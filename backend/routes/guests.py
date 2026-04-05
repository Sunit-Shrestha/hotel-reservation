from flask import Blueprint, jsonify, request
from sqlalchemy.exc import IntegrityError

from models import Guest, db
from routes.utils import model_to_dict


guests_bp = Blueprint("guests", __name__)


GUEST_FIELDS = [
    "guest_id",
    "first_name",
    "last_name",
    "email",
    "phone",
    "address",
    "id_proof_type",
    "id_proof_number",
]


@guests_bp.get("/api/guests")
def get_guests():
    guests = Guest.query.order_by(Guest.guest_id.desc()).all()
    return jsonify([model_to_dict(guest, GUEST_FIELDS) for guest in guests])


@guests_bp.post("/api/guests")
def create_guest():
    data = request.get_json() or {}

    required_fields = ["first_name", "last_name", "email"]
    missing = [field for field in required_fields if not data.get(field)]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    guest = Guest(
        first_name=data["first_name"],
        last_name=data["last_name"],
        email=data["email"],
        phone=data.get("phone"),
        address=data.get("address"),
        id_proof_type=data.get("id_proof_type"),
        id_proof_number=data.get("id_proof_number"),
    )
    db.session.add(guest)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Guest email already exists"}), 409

    return jsonify(model_to_dict(guest, GUEST_FIELDS)), 201


@guests_bp.put("/api/guests/<int:guest_id>")
def update_guest(guest_id):
    guest = Guest.query.get_or_404(guest_id)
    data = request.get_json() or {}

    for field in [
        "first_name",
        "last_name",
        "email",
        "phone",
        "address",
        "id_proof_type",
        "id_proof_number",
    ]:
        if field in data:
            setattr(guest, field, data[field])

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Guest email already exists"}), 409

    return jsonify(model_to_dict(guest, GUEST_FIELDS))


@guests_bp.delete("/api/guests/<int:guest_id>")
def delete_guest(guest_id):
    guest = Guest.query.get_or_404(guest_id)
    db.session.delete(guest)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Cannot delete guest with active reservations"}), 400

    return jsonify({"message": "Guest deleted"})
