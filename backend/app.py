from flask import Flask, jsonify
from flask_cors import CORS

from config import (
    JSON_SORT_KEYS,
    SQLALCHEMY_DATABASE_URI,
    SQLALCHEMY_TRACK_MODIFICATIONS,
)
from models import db
from routes.dashboard import dashboard_bp
from routes.guests import guests_bp
from routes.payments import payments_bp
from routes.reservations import reservations_bp
from routes.rooms import rooms_bp


def create_app() -> Flask:
    app = Flask(__name__)
    app.config["SQLALCHEMY_DATABASE_URI"] = SQLALCHEMY_DATABASE_URI
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = SQLALCHEMY_TRACK_MODIFICATIONS
    app.config["JSON_SORT_KEYS"] = JSON_SORT_KEYS

    CORS(app)
    db.init_app(app)

    app.register_blueprint(guests_bp)
    app.register_blueprint(rooms_bp)
    app.register_blueprint(reservations_bp)
    app.register_blueprint(payments_bp)
    app.register_blueprint(dashboard_bp)

    @app.get("/")
    def root():
        return jsonify({"service": "hotel-reservation-api", "status": "ok"})

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True)
