from flask import Blueprint, jsonify, request
from sqlalchemy.exc import IntegrityError

from models import Payment, db
from routes.utils import model_to_dict


payments_bp = Blueprint("payments", __name__)


PAYMENT_FIELDS = [
    "payment_id",
    "reservation_id",
    "status",
    "transaction_id",
    "payment_date",
    "method",
    "amount",
]


@payments_bp.get("/api/payments")
def get_payments():
    status_filter = request.args.get("status")
    query = Payment.query
    if status_filter:
        query = query.filter_by(status=status_filter)

    payments = query.order_by(Payment.payment_id.desc()).all()
    return jsonify([model_to_dict(payment, PAYMENT_FIELDS) for payment in payments])


@payments_bp.post("/api/payments")
def create_payment():
    data = request.get_json() or {}

    required_fields = ["reservation_id", "amount"]
    missing = [field for field in required_fields if data.get(field) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    payment = Payment(
        reservation_id=data["reservation_id"],
        status=data.get("status", "pending"),
        transaction_id=data.get("transaction_id"),
        method=data.get("method"),
        amount=data["amount"],
    )
    db.session.add(payment)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify(
            {"error": "Payment creation failed (transaction_id may already exist)"}
        ), 400

    return jsonify(model_to_dict(payment, PAYMENT_FIELDS)), 201


@payments_bp.put("/api/payments/<int:payment_id>")
def update_payment(payment_id):
    payment = Payment.query.get_or_404(payment_id)
    data = request.get_json() or {}

    for field in ["reservation_id", "status", "transaction_id", "method", "amount"]:
        if field in data:
            setattr(payment, field, data[field])

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Payment update failed"}), 400

    return jsonify(model_to_dict(payment, PAYMENT_FIELDS))


@payments_bp.delete("/api/payments/<int:payment_id>")
def delete_payment(payment_id):
    payment = Payment.query.get_or_404(payment_id)
    db.session.delete(payment)
    db.session.commit()
    return jsonify({"message": "Payment deleted"})
