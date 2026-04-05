from flask import Blueprint, jsonify
from sqlalchemy import func

from models import Guest, Payment, Reservation, Room, db


dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.get("/api/dashboard/stats")
def get_dashboard_stats():
    active_reservations = Reservation.query.filter(
        Reservation.status.in_(["pending", "confirmed"])
    ).count()
    available_rooms = Room.query.filter_by(status="available").count()
    total_guests = Guest.query.count()

    recent_payments = (
        db.session.query(func.coalesce(func.sum(Payment.amount), 0))
        .filter(Payment.status == "completed")
        .scalar()
    )

    return jsonify(
        {
            "active_reservations": active_reservations,
            "available_rooms": available_rooms,
            "total_guests": total_guests,
            "recent_payments_total": float(recent_payments or 0),
        }
    )
