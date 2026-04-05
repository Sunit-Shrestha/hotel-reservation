CREATE DATABASE IF NOT EXISTS HotelReservationSystem;
USE HotelReservationSystem;

CREATE TABLE Hotel (
    hotel_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255),
    city VARCHAR(60) NOT NULL,
    country VARCHAR(60) NOT NULL,
    phone VARCHAR(20),
    star_rating TINYINT CHECK (star_rating BETWEEN 1 AND 5)
);

CREATE TABLE Guest (
    guest_id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    address VARCHAR(255),
    id_proof_type VARCHAR(30),
    id_proof_number VARCHAR(50)
);

CREATE TABLE Staff (
    staff_id INT PRIMARY KEY AUTO_INCREMENT,
    hotel_id INT NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    role VARCHAR(50),
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    FOREIGN KEY (hotel_id) REFERENCES Hotel(hotel_id) ON DELETE CASCADE
);

CREATE TABLE Room_Type (
    room_type_id INT PRIMARY KEY AUTO_INCREMENT,
    hotel_id INT NOT NULL,
    type_name VARCHAR(50) NOT NULL,
    base_price DECIMAL(10,2) NOT NULL,
    max_occupancy INT,
    description TEXT,
    FOREIGN KEY (hotel_id) REFERENCES Hotel(hotel_id) ON DELETE CASCADE
);

CREATE TABLE Room (
    room_id INT PRIMARY KEY AUTO_INCREMENT,
    hotel_id INT NOT NULL,
    room_type_id INT NOT NULL,
    room_number VARCHAR(10) NOT NULL,
    floor INT,
    status ENUM('available','occupied','maintenance') DEFAULT 'available',
    FOREIGN KEY (hotel_id) REFERENCES Hotel(hotel_id) ON DELETE CASCADE,
    FOREIGN KEY (room_type_id) REFERENCES Room_Type(room_type_id) ON DELETE CASCADE
);

CREATE TABLE Reservation (
    reservation_id INT PRIMARY KEY AUTO_INCREMENT,
    guest_id INT NOT NULL,
    room_id INT NOT NULL,
    staff_id INT,
    num_guests INT NOT NULL DEFAULT 1,
    status ENUM('pending','confirmed','cancelled','completed') DEFAULT 'pending',
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10,2),
    FOREIGN KEY (guest_id) REFERENCES Guest(guest_id) ON DELETE RESTRICT,
    FOREIGN KEY (room_id) REFERENCES Room(room_id) ON DELETE RESTRICT,
    FOREIGN KEY (staff_id) REFERENCES Staff(staff_id) ON DELETE SET NULL,
    CHECK (check_out_date > check_in_date)
);

CREATE TABLE Payment (
    payment_id INT PRIMARY KEY AUTO_INCREMENT,
    reservation_id INT NOT NULL,
    status ENUM('pending','completed','refunded') DEFAULT 'pending',
    transaction_id VARCHAR(100) UNIQUE,
    payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    method ENUM('cash','card','online','upi'),
    amount DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (reservation_id) REFERENCES Reservation(reservation_id) ON DELETE CASCADE
);

INSERT INTO Hotel (name, address, city, country, phone, star_rating)
VALUES ('Grand Palace Hotel', 'Thamel Road', 'Kathmandu', 'Nepal', '+977-1-4234567', 4);

INSERT INTO Room_Type (hotel_id, type_name, base_price, max_occupancy, description)
VALUES
(1, 'Standard', 3500.00, 2, 'Comfortable room with garden view'),
(1, 'Deluxe', 6000.00, 2, 'Spacious room with mountain view'),
(1, 'Suite', 12000.00, 4, 'Luxury suite with lounge area');

INSERT INTO Room (hotel_id, room_type_id, room_number, floor, status)
VALUES
(1, 1, '101', 1, 'available'),
(1, 1, '102', 1, 'available'),
(1, 2, '201', 2, 'available'),
(1, 3, '301', 3, 'available');

INSERT INTO Guest (first_name, last_name, email, phone, address, id_proof_type, id_proof_number)
VALUES ('Aarav', 'Sharma', 'aarav.sharma@email.com', '+977-9801234567', 'Lazimpat, Kathmandu', 'Passport', 'P12345678');

INSERT INTO Staff (hotel_id, first_name, last_name, role, email, phone)
VALUES (1, 'Sita', 'Thapa', 'Receptionist', 'sita.thapa@grandpalace.com', '+977-9812345678');

INSERT INTO Reservation (guest_id, room_id, staff_id, num_guests, status, check_in_date, check_out_date, total_amount)
VALUES (1, 3, 1, 2, 'confirmed', '2025-06-01', '2025-06-04', 18000.00);

INSERT INTO Payment (reservation_id, status, transaction_id, payment_date, method, amount)
VALUES (1, 'completed', 'TXN-2025-00123', '2025-05-20 10:30:00', 'card', 18000.00);

INSERT INTO Hotel (name, address, city, country, phone, star_rating)
VALUES ('Hilton Hotel', 'Sagarmatha', 'Solukhumbu', 'Nepal', '+977-1-4234568', 5);

INSERT INTO Room (hotel_id, room_type_id, room_number, floor, status)
VALUES
(2, 1, '101', 1, 'available'),
(2, 1, '102', 1, 'available'),
(2, 2, '201', 2, 'available'),
(2, 3, '301', 3, 'available');