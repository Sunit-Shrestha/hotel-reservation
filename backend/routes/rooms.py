from flask import Blueprint, jsonify, request
from sqlalchemy.exc import IntegrityError

from models import Hotel, Room, RoomType, db
from routes.utils import model_to_dict


rooms_bp = Blueprint("rooms", __name__)


HOTEL_FIELDS = [
    "hotel_id",
    "name",
    "address",
    "city",
    "country",
    "phone",
    "star_rating",
]
ROOM_TYPE_FIELDS = [
    "room_type_id",
    "hotel_id",
    "type_name",
    "base_price",
    "max_occupancy",
    "description",
]
ROOM_FIELDS = ["room_id", "hotel_id", "room_type_id", "room_number", "floor", "status"]


@rooms_bp.get("/api/hotels")
def get_hotels():
    hotels = Hotel.query.order_by(Hotel.hotel_id).all()
    return jsonify([model_to_dict(h, HOTEL_FIELDS) for h in hotels])


@rooms_bp.get("/api/room-types")
def get_room_types():
    hotel_id = request.args.get("hotel_id", type=int)
    query = RoomType.query
    if hotel_id:
        query = query.filter_by(hotel_id=hotel_id)
    room_types = query.order_by(RoomType.room_type_id).all()
    return jsonify([model_to_dict(rt, ROOM_TYPE_FIELDS) for rt in room_types])


@rooms_bp.post("/api/room-types")
def create_room_type():
    data = request.get_json() or {}
    required_fields = ["hotel_id", "type_name", "base_price"]
    missing = [field for field in required_fields if data.get(field) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    room_type = RoomType(
        hotel_id=data["hotel_id"],
        type_name=data["type_name"],
        base_price=data["base_price"],
        max_occupancy=data.get("max_occupancy"),
        description=data.get("description"),
    )
    db.session.add(room_type)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Failed to create room type"}), 400

    return jsonify(model_to_dict(room_type, ROOM_TYPE_FIELDS)), 201


@rooms_bp.put("/api/room-types/<int:room_type_id>")
def update_room_type(room_type_id):
    room_type = RoomType.query.get_or_404(room_type_id)
    data = request.get_json() or {}

    for field in [
        "hotel_id",
        "type_name",
        "base_price",
        "max_occupancy",
        "description",
    ]:
        if field in data:
            setattr(room_type, field, data[field])

    db.session.commit()
    return jsonify(model_to_dict(room_type, ROOM_TYPE_FIELDS))


@rooms_bp.get("/api/rooms")
def get_rooms():
    hotel_id = request.args.get("hotel_id", type=int)
    room_type_id = request.args.get("room_type_id", type=int)
    status = request.args.get("status")

    query = Room.query
    if hotel_id:
        query = query.filter_by(hotel_id=hotel_id)
    if room_type_id:
        query = query.filter_by(room_type_id=room_type_id)
    if status:
        query = query.filter_by(status=status)

    rooms = query.order_by(Room.room_id).all()
    return jsonify([model_to_dict(room, ROOM_FIELDS) for room in rooms])


@rooms_bp.post("/api/rooms")
def create_room():
    data = request.get_json() or {}
    required_fields = ["hotel_id", "room_type_id", "room_number"]
    missing = [field for field in required_fields if data.get(field) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    room = Room(
        hotel_id=data["hotel_id"],
        room_type_id=data["room_type_id"],
        room_number=data["room_number"],
        floor=data.get("floor"),
        status=data.get("status", "available"),
    )
    db.session.add(room)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Failed to create room"}), 400

    return jsonify(model_to_dict(room, ROOM_FIELDS)), 201


@rooms_bp.put("/api/rooms/<int:room_id>")
def update_room(room_id):
    room = Room.query.get_or_404(room_id)
    data = request.get_json() or {}

    for field in ["hotel_id", "room_type_id", "room_number", "floor", "status"]:
        if field in data:
            setattr(room, field, data[field])

    db.session.commit()
    return jsonify(model_to_dict(room, ROOM_FIELDS))


@rooms_bp.delete("/api/rooms/<int:room_id>")
def delete_room(room_id):
    room = Room.query.get_or_404(room_id)
    db.session.delete(room)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Cannot delete room with active reservations"}), 400

    return jsonify({"message": "Room deleted"})
