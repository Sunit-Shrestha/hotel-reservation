import { useEffect, useState } from "react";
import api from "../api/axios";

const initialRoomType = {
	hotel_id: "",
	type_name: "",
	base_price: "",
	max_occupancy: "",
	description: ""
};

const initialRoom = {
	hotel_id: "",
	room_type_id: "",
	room_number: "",
	floor: "",
	status: "available"
};

function RoomManager({ onMutate }) {
	const [hotels, setHotels] = useState([]);
	const [roomTypes, setRoomTypes] = useState([]);
	const [rooms, setRooms] = useState([]);
	const [roomTypeForm, setRoomTypeForm] = useState(initialRoomType);
	const [roomForm, setRoomForm] = useState(initialRoom);
	const [error, setError] = useState("");

	const loadAll = async () => {
		const [hotelsRes, roomTypesRes, roomsRes] = await Promise.all([
			api.get("/hotels"),
			api.get("/room-types"),
			api.get("/rooms")
		]);

		setHotels(hotelsRes.data);
		setRoomTypes(roomTypesRes.data);
		setRooms(roomsRes.data);

		if (hotelsRes.data.length > 0) {
			const firstHotelId = String(hotelsRes.data[0].hotel_id);
			setRoomTypeForm((prev) => ({ ...prev, hotel_id: prev.hotel_id || firstHotelId }));
			setRoomForm((prev) => ({ ...prev, hotel_id: prev.hotel_id || firstHotelId }));
		}
	};

	useEffect(() => {
		loadAll();
	}, []);

	const handleRoomTypeSubmit = async (event) => {
		event.preventDefault();
		setError("");

		try {
			await api.post("/room-types", {
				...roomTypeForm,
				hotel_id: Number(roomTypeForm.hotel_id),
				base_price: Number(roomTypeForm.base_price),
				max_occupancy: roomTypeForm.max_occupancy ? Number(roomTypeForm.max_occupancy) : null
			});
			setRoomTypeForm((prev) => ({ ...initialRoomType, hotel_id: prev.hotel_id }));
			await loadAll();
			onMutate();
		} catch (err) {
			setError(err.response?.data?.error || "Failed to create room type");
		}
	};

	const handleRoomSubmit = async (event) => {
		event.preventDefault();
		setError("");

		try {
			await api.post("/rooms", {
				...roomForm,
				hotel_id: Number(roomForm.hotel_id),
				room_type_id: Number(roomForm.room_type_id),
				floor: roomForm.floor ? Number(roomForm.floor) : null
			});
			setRoomForm((prev) => ({ ...initialRoom, hotel_id: prev.hotel_id, status: "available" }));
			await loadAll();
			onMutate();
		} catch (err) {
			setError(err.response?.data?.error || "Failed to create room");
		}
	};

	return (
		<section className="card">
			<h2>Room and Room Type Management</h2>
			{error && <p className="error-text">{error}</p>}

			<form className="stack" onSubmit={handleRoomTypeSubmit}>
				<h3>Create Room Type</h3>
				<div className="row">
					<select value={roomTypeForm.hotel_id} onChange={(e) => setRoomTypeForm((prev) => ({ ...prev, hotel_id: e.target.value }))} required>
						<option value="">Select hotel</option>
						{hotels.map((hotel) => (
							<option key={hotel.hotel_id} value={hotel.hotel_id}>{hotel.name}</option>
						))}
					</select>
					<input value={roomTypeForm.type_name} onChange={(e) => setRoomTypeForm((prev) => ({ ...prev, type_name: e.target.value }))} placeholder="Type name" required />
				</div>
				<div className="row">
					<input type="number" min="0" step="0.01" value={roomTypeForm.base_price} onChange={(e) => setRoomTypeForm((prev) => ({ ...prev, base_price: e.target.value }))} placeholder="Base price" required />
					<input type="number" min="1" value={roomTypeForm.max_occupancy} onChange={(e) => setRoomTypeForm((prev) => ({ ...prev, max_occupancy: e.target.value }))} placeholder="Max occupancy" />
				</div>
				<input value={roomTypeForm.description} onChange={(e) => setRoomTypeForm((prev) => ({ ...prev, description: e.target.value }))} placeholder="Description" />
				<button type="submit">Add Room Type</button>
			</form>

			<form className="stack" onSubmit={handleRoomSubmit}>
				<h3>Create Room</h3>
				<div className="row">
					<select value={roomForm.hotel_id} onChange={(e) => setRoomForm((prev) => ({ ...prev, hotel_id: e.target.value }))} required>
						<option value="">Select hotel</option>
						{hotels.map((hotel) => (
							<option key={hotel.hotel_id} value={hotel.hotel_id}>{hotel.name}</option>
						))}
					</select>
					<select value={roomForm.room_type_id} onChange={(e) => setRoomForm((prev) => ({ ...prev, room_type_id: e.target.value }))} required>
						<option value="">Select room type</option>
						{roomTypes
							.filter((rt) => String(rt.hotel_id) === String(roomForm.hotel_id))
							.map((roomType) => (
								<option key={roomType.room_type_id} value={roomType.room_type_id}>
									{roomType.type_name} (NPR {Number(roomType.base_price).toLocaleString()})
								</option>
							))}
					</select>
				</div>
				<div className="row">
					<input value={roomForm.room_number} onChange={(e) => setRoomForm((prev) => ({ ...prev, room_number: e.target.value }))} placeholder="Room number" required />
					<input type="number" value={roomForm.floor} onChange={(e) => setRoomForm((prev) => ({ ...prev, floor: e.target.value }))} placeholder="Floor" />
				</div>
				<select value={roomForm.status} onChange={(e) => setRoomForm((prev) => ({ ...prev, status: e.target.value }))}>
					<option value="available">available</option>
					<option value="occupied">occupied</option>
					<option value="maintenance">maintenance</option>
				</select>
				<button type="submit">Add Room</button>
			</form>

			<div className="table-wrap">
				<table>
					<thead>
						<tr>
							<th>Room</th>
							<th>Hotel</th>
							<th>Type</th>
							<th>Status</th>
						</tr>
					</thead>
					<tbody>
						{rooms.map((room) => {
							const hotel = hotels.find((h) => h.hotel_id === room.hotel_id);
							const roomType = roomTypes.find((rt) => rt.room_type_id === room.room_type_id);
							return (
								<tr key={room.room_id}>
									<td>{room.room_number}</td>
									<td>{hotel?.name || room.hotel_id}</td>
									<td>{roomType?.type_name || room.room_type_id}</td>
									<td>{room.status}</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</section>
	);
}

export default RoomManager;
