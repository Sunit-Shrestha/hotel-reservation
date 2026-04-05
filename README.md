# Hotel Reservation System

This project implements the architecture defined in the DBMS project report:

- Frontend: React 18 + Vite + Axios
- Backend: Python Flask + Flask-SQLAlchemy + Flask-CORS
- Database: MySQL / MariaDB (7-table normalized schema)

## Project Structure

```text
hotel-reservation/
  backend/
    app.py
    config.py
    models.py
    routes/
      dashboard.py
      guests.py
      rooms.py
      reservations.py
      payments.py
    hotel_reservation.sql
    requirements.txt
  frontend/
    package.json
    vite.config.js
    src/
      App.jsx
      api/axios.js
      components/
      styles.css
```

## Backend Setup (Flask)

1. Open a terminal at project root.
2. Create and activate virtual environment:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Configure database credentials:

```bash
cp .env.example .env
# edit .env values
```

5. Run backend:

```bash
flask --app app.py run --debug
```

Backend URL: http://localhost:5000

## Database Initialization

1. Create DB and load schema/data:

```bash
mysql -u root -p < backend/hotel_reservation.sql
```

2. Verify tables:

```bash
mysql -u root -p -e "USE HotelReservationSystem; SHOW TABLES;"
```

## Frontend Setup (React + Vite)

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Run frontend:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

Vite proxies `/api` to Flask at `http://localhost:5000`.

## Key API Endpoints

- `GET/POST/PUT/DELETE /api/guests`
- `GET/POST/PUT/DELETE /api/rooms`
- `GET/POST/PUT /api/room-types`
- `GET/POST/PUT/DELETE /api/reservations`
- `GET/POST/PUT/DELETE /api/payments`
- `GET /api/dashboard/stats`

## Notes

- Reservation creation enforces check-out after check-in.
- Overlapping reservation prevention is included in API logic.
- SQL foreign key rules align with the report schema.
