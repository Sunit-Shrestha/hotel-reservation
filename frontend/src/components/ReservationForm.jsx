import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const initialForm = {
	guest_id: "",
	staff_id: "",
	hotel_id: "",
	room_type_id: "",
	room_id: "",
	num_guests: 1,
	status: "pending",
	check_in_date: "",
	check_out_date: ""
};

function ReservationForm({ onMutate }) {
	const [form, setForm] = useState(initialForm);
	const [guests, setGuests] = useState([]);
	const [staff, setStaff] = useState([]);
	const [hotels, setHotels] = useState([]);
	const [roomTypes, setRoomTypes] = useState([]);
	const [rooms, setRooms] = useState([]);
	const [reservations, setReservations] = useState([]);
	const [statusFilter, setStatusFilter] = useState("all");
	const [error, setError] = useState("");

	const loadSeedData = async () => {
		const [guestRes, reservationRes, hotelRes] = await Promise.all([
			api.get("/guests"),
			api.get("/reservations"),
			api.get("/hotels")
		]);

		setGuests(guestRes.data);
		setReservations(reservationRes.data);
		setHotels(hotelRes.data);

		if (hotelRes.data.length > 0) {
			setForm((prev) => ({ ...prev, hotel_id: prev.hotel_id || String(hotelRes.data[0].hotel_id) }));
		}

		if (hotelRes.data.length > 0) {
			const { data: hotelRoomTypes } = await api.get("/room-types", {
				params: { hotel_id: hotelRes.data[0].hotel_id }
			});
			setRoomTypes(hotelRoomTypes);
			if (hotelRoomTypes.length > 0) {
				setForm((prev) => ({ ...prev, room_type_id: prev.room_type_id || String(hotelRoomTypes[0].room_type_id) }));
			}
		}

		setStaff([]);
	};

	const loadReservations = async () => {
		const response = await api.get("/reservations", {
			params: statusFilter === "all" ? {} : { status: statusFilter }
		});
		setReservations(response.data);
	};

	useEffect(() => {
		loadSeedData();
		loadReservations();
	}, []);

	useEffect(() => {
		loadReservations();
	}, [statusFilter]);

	useEffect(() => {
		if (!form.hotel_id) {
			setRoomTypes([]);
			return;
		}

		const fetchRoomTypes = async () => {
			const response = await api.get("/room-types", {
				params: { hotel_id: Number(form.hotel_id) }
			});
			setRoomTypes(response.data);
			setForm((prev) => ({
				...prev,
				room_type_id: response.data.length > 0 ? String(response.data[0].room_type_id) : "",
				room_id: ""
			}));
		};

		fetchRoomTypes();
	}, [form.hotel_id]);

	useEffect(() => {
		if (!form.room_type_id) {
			setRooms([]);
			return;
		}

		const fetchRooms = async () => {
			const response = await api.get("/rooms", {
				params: {
					room_type_id: Number(form.room_type_id),
					status: "available"
				}
			});
			setRooms(response.data);
			setForm((prev) => ({
				...prev,
				room_id: response.data.length > 0 ? String(response.data[0].room_id) : ""
			}));
		};

		fetchRooms();
	}, [form.room_type_id]);

	const selectedRoomType = useMemo(
		() => roomTypes.find((rt) => String(rt.room_type_id) === String(form.room_type_id)),
		[roomTypes, form.room_type_id]
	);

	const totalAmount = useMemo(() => {
		if (!form.check_in_date || !form.check_out_date || !selectedRoomType) {
			return 0;
		}

		const checkIn = new Date(form.check_in_date);
		const checkOut = new Date(form.check_out_date);
		const dayMs = 24 * 60 * 60 * 1000;
		const nights = Math.max(0, Math.round((checkOut - checkIn) / dayMs));

		return nights * Number(selectedRoomType.base_price || 0);
	}, [form.check_in_date, form.check_out_date, selectedRoomType]);

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");

		try {
			await api.post("/reservations", {
				guest_id: Number(form.guest_id),
				room_id: Number(form.room_id),
				staff_id: form.staff_id ? Number(form.staff_id) : null,
				num_guests: Number(form.num_guests),
				status: form.status,
				check_in_date: form.check_in_date,
				check_out_date: form.check_out_date,
				total_amount: totalAmount
			});

			setForm((prev) => ({
				...initialForm,
				hotel_id: prev.hotel_id,
				room_type_id: prev.room_type_id,
				room_id: prev.room_id
			}));

			await loadReservations();
			onMutate();
		} catch (err) {
			setError(err.response?.data?.error || "Failed to create reservation");
		}
	};

	return (
		<section className="card">
			<h2>Reservation Management</h2>
			<form className="stack" onSubmit={handleSubmit}>
				<div className="row">
					<select value={form.guest_id} onChange={(e) => setForm((prev) => ({ ...prev, guest_id: e.target.value }))} required>
						<option value="">Select guest</option>
						{guests.map((guest) => (
							<option key={guest.guest_id} value={guest.guest_id}>
								{guest.first_name} {guest.last_name}
							</option>
						))}
					</select>
					<select value={form.staff_id} onChange={(e) => setForm((prev) => ({ ...prev, staff_id: e.target.value }))}>
						<option value="">Staff (optional)</option>
						{staff.map((member) => (
							<option key={member.staff_id} value={member.staff_id}>
								{member.first_name} {member.last_name}
							</option>
						))}
					</select>
				</div>

				<div className="row">
					<select value={form.hotel_id} onChange={(e) => setForm((prev) => ({ ...prev, hotel_id: e.target.value }))} required>
						<option value="">Select hotel</option>
						{hotels.map((hotel) => (
							<option key={hotel.hotel_id} value={hotel.hotel_id}>{hotel.name}</option>
						))}
					</select>
					<select value={form.room_type_id} onChange={(e) => setForm((prev) => ({ ...prev, room_type_id: e.target.value }))} required>
						<option value="">Select room type</option>
						{roomTypes.map((roomType) => (
							<option key={roomType.room_type_id} value={roomType.room_type_id}>
								{roomType.type_name} (NPR {Number(roomType.base_price).toLocaleString()})
							</option>
						))}
					</select>
				</div>

				<div className="row">
					<select value={form.room_id} onChange={(e) => setForm((prev) => ({ ...prev, room_id: e.target.value }))} required>
						<option value="">Select room</option>
						{rooms.map((room) => (
							<option key={room.room_id} value={room.room_id}>Room {room.room_number}</option>
						))}
					</select>
					<input type="number" min="1" value={form.num_guests} onChange={(e) => setForm((prev) => ({ ...prev, num_guests: e.target.value }))} placeholder="No. of guests" required />
				</div>

				<div className="row">
					<input type="date" value={form.check_in_date} onChange={(e) => setForm((prev) => ({ ...prev, check_in_date: e.target.value }))} required />
					<input type="date" value={form.check_out_date} onChange={(e) => setForm((prev) => ({ ...prev, check_out_date: e.target.value }))} required />
				</div>

				<div className="row">
					<select value={form.status} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}>
						<option value="pending">pending</option>
						<option value="confirmed">confirmed</option>
						<option value="cancelled">cancelled</option>
						<option value="completed">completed</option>
					</select>
					<input value={`NPR ${Number(totalAmount).toLocaleString()}`} readOnly />
				</div>

				<button type="submit">Create Reservation</button>
			</form>
			{error && <p className="error-text">{error}</p>}

			<div className="row row-tight">
				<label htmlFor="reservationFilter">Filter:</label>
				<select id="reservationFilter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
					<option value="all">all</option>
					<option value="pending">pending</option>
					<option value="confirmed">confirmed</option>
					<option value="cancelled">cancelled</option>
					<option value="completed">completed</option>
				</select>
			</div>

			<div className="table-wrap">
				<table>
					<thead>
						<tr>
							<th>ID</th>
							<th>Guest</th>
							<th>Room</th>
							<th>Status</th>
							<th>Dates</th>
							<th>Total</th>
						</tr>
					</thead>
					<tbody>
						{reservations.map((reservation) => (
							<tr key={reservation.reservation_id}>
								<td>{reservation.reservation_id}</td>
								<td>{reservation.guest_id}</td>
								<td>{reservation.room_id}</td>
								<td>{reservation.status}</td>
								<td>{reservation.check_in_date} to {reservation.check_out_date}</td>
								<td>NPR {Number(reservation.total_amount || 0).toLocaleString()}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
}

export default ReservationForm;
