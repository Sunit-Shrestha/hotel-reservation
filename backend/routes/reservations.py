from datetime import date

from flask import Blueprint, jsonify, request

from models import Reservation, Room, RoomType, db
from routes.utils import model_to_dict


reservations_bp = Blueprint("reservations", __name__)


RESERVATION_FIELDS = [
    "reservation_id",
    "guest_id",
    "room_id",
    "staff_id",
    "num_guests",
    "status",
    "check_in_date",
    "check_out_date",
    "created_at",
    "total_amount",
]


def _parse_date(value, key):
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        raise ValueError(f"Invalid {key}; expected YYYY-MM-DD")


def _has_booking_conflict(
    room_id, check_in_date, check_out_date, ignore_reservation_id=None
):
    query = Reservation.query.filter(
        Reservation.room_id == room_id,
        Reservation.status != "cancelled",
        Reservation.check_in_date < check_out_date,
        Reservation.check_out_date > check_in_date,
    )
    if ignore_reservation_id:
        query = query.filter(Reservation.reservation_id != ignore_reservation_id)
    return db.session.query(query.exists()).scalar()


def _compute_total_amount(room_id, check_in_date, check_out_date):
    room = Room.query.filter_by(room_id=room_id).first()
    if not room:
        raise ValueError("room_id does not exist")

    room_type = RoomType.query.filter_by(room_type_id=room.room_type_id).first()
    if not room_type:
        raise ValueError("Room type not found")

    nights = (check_out_date - check_in_date).days
    if nights <= 0:
        raise ValueError("check_out_date must be after check_in_date")

    return nights * float(room_type.base_price)


@reservations_bp.get("/api/reservations")
def get_reservations():
    status_filter = request.args.get("status")

    query = Reservation.query
    if status_filter:
        query = query.filter_by(status=status_filter)

    reservations = query.order_by(Reservation.reservation_id.desc()).all()
    return jsonify(
        [model_to_dict(reservation, RESERVATION_FIELDS) for reservation in reservations]
    )


@reservations_bp.post("/api/reservations")
def create_reservation():
    data = request.get_json() or {}

    required_fields = ["guest_id", "room_id", "check_in_date", "check_out_date"]
    missing = [field for field in required_fields if data.get(field) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    try:
        check_in_date = _parse_date(data.get("check_in_date"), "check_in_date")
        check_out_date = _parse_date(data.get("check_out_date"), "check_out_date")
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    if check_out_date <= check_in_date:
        return jsonify({"error": "check_out_date must be after check_in_date"}), 400

    if _has_booking_conflict(data["room_id"], check_in_date, check_out_date):
        return jsonify({"error": "Room already booked for overlapping dates"}), 409

    try:
        total_amount = data.get("total_amount") or _compute_total_amount(
            data["room_id"], check_in_date, check_out_date
        )
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    reservation = Reservation(
        guest_id=data["guest_id"],
        room_id=data["room_id"],
        staff_id=data.get("staff_id"),
        num_guests=data.get("num_guests", 1),
        status=data.get("status", "pending"),
        check_in_date=check_in_date,
        check_out_date=check_out_date,
        total_amount=total_amount,
    )
    db.session.add(reservation)
    db.session.commit()

    return jsonify(model_to_dict(reservation, RESERVATION_FIELDS)), 201


@reservations_bp.put("/api/reservations/<int:reservation_id>")
def update_reservation(reservation_id):
    reservation = Reservation.query.get_or_404(reservation_id)
    data = request.get_json() or {}

    check_in_date = reservation.check_in_date
    check_out_date = reservation.check_out_date

    if "check_in_date" in data:
        try:
            check_in_date = _parse_date(data["check_in_date"], "check_in_date")
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

    if "check_out_date" in data:
        try:
            check_out_date = _parse_date(data["check_out_date"], "check_out_date")
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

    if check_out_date <= check_in_date:
        return jsonify({"error": "check_out_date must be after check_in_date"}), 400

    room_id = data.get("room_id", reservation.room_id)
    if _has_booking_conflict(
        room_id, check_in_date, check_out_date, reservation.reservation_id
    ):
        return jsonify({"error": "Room already booked for overlapping dates"}), 409

    for field in [
        "guest_id",
        "room_id",
        "staff_id",
        "num_guests",
        "status",
        "total_amount",
    ]:
        if field in data:
            setattr(reservation, field, data[field])

    reservation.check_in_date = check_in_date
    reservation.check_out_date = check_out_date

    if "total_amount" not in data:
        try:
            reservation.total_amount = _compute_total_amount(
                reservation.room_id,
                reservation.check_in_date,
                reservation.check_out_date,
            )
        except ValueError:
            pass

    db.session.commit()
    return jsonify(model_to_dict(reservation, RESERVATION_FIELDS))


@reservations_bp.delete("/api/reservations/<int:reservation_id>")
def delete_reservation(reservation_id):
    reservation = Reservation.query.get_or_404(reservation_id)
    db.session.delete(reservation)
    db.session.commit()
    return jsonify({"message": "Reservation deleted"})
