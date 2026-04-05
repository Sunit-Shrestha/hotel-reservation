from flask_sqlalchemy import SQLAlchemy


db = SQLAlchemy()


class Hotel(db.Model):
    __tablename__ = "Hotel"

    hotel_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    address = db.Column(db.String(255))
    city = db.Column(db.String(60), nullable=False)
    country = db.Column(db.String(60), nullable=False)
    phone = db.Column(db.String(20))
    star_rating = db.Column(db.Integer)


class Guest(db.Model):
    __tablename__ = "Guest"

    guest_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    phone = db.Column(db.String(20))
    address = db.Column(db.String(255))
    id_proof_type = db.Column(db.String(30))
    id_proof_number = db.Column(db.String(50))


class Staff(db.Model):
    __tablename__ = "Staff"

    staff_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    hotel_id = db.Column(db.Integer, db.ForeignKey("Hotel.hotel_id"), nullable=False)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    role = db.Column(db.String(50))
    email = db.Column(db.String(100), unique=True)
    phone = db.Column(db.String(20))


class RoomType(db.Model):
    __tablename__ = "Room_Type"

    room_type_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    hotel_id = db.Column(db.Integer, db.ForeignKey("Hotel.hotel_id"), nullable=False)
    type_name = db.Column(db.String(50), nullable=False)
    base_price = db.Column(db.Numeric(10, 2), nullable=False)
    max_occupancy = db.Column(db.Integer)
    description = db.Column(db.Text)


class Room(db.Model):
    __tablename__ = "Room"

    room_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    hotel_id = db.Column(db.Integer, db.ForeignKey("Hotel.hotel_id"), nullable=False)
    room_type_id = db.Column(
        db.Integer, db.ForeignKey("Room_Type.room_type_id"), nullable=False
    )
    room_number = db.Column(db.String(10), nullable=False)
    floor = db.Column(db.Integer)
    status = db.Column(
        db.Enum("available", "occupied", "maintenance", name="room_status"),
        default="available",
        nullable=False,
    )


class Reservation(db.Model):
    __tablename__ = "Reservation"

    reservation_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    guest_id = db.Column(db.Integer, db.ForeignKey("Guest.guest_id"), nullable=False)
    room_id = db.Column(db.Integer, db.ForeignKey("Room.room_id"), nullable=False)
    staff_id = db.Column(db.Integer, db.ForeignKey("Staff.staff_id"), nullable=True)
    num_guests = db.Column(db.Integer, nullable=False, default=1)
    status = db.Column(
        db.Enum(
            "pending", "confirmed", "cancelled", "completed", name="reservation_status"
        ),
        default="pending",
        nullable=False,
    )
    check_in_date = db.Column(db.Date, nullable=False)
    check_out_date = db.Column(db.Date, nullable=False)
    created_at = db.Column(db.DateTime, server_default=db.func.now())
    total_amount = db.Column(db.Numeric(10, 2))


class Payment(db.Model):
    __tablename__ = "Payment"

    payment_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    reservation_id = db.Column(
        db.Integer, db.ForeignKey("Reservation.reservation_id"), nullable=False
    )
    status = db.Column(
        db.Enum("pending", "completed", "refunded", name="payment_status"),
        default="pending",
        nullable=False,
    )
    transaction_id = db.Column(db.String(100), unique=True)
    payment_date = db.Column(db.DateTime, server_default=db.func.now())
    method = db.Column(db.Enum("cash", "card", "online", "upi", name="payment_method"))
    amount = db.Column(db.Numeric(10, 2), nullable=False)
