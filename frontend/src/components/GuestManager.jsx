import { useEffect, useState } from "react";
import api from "../api/axios";

const initialForm = {
	first_name: "",
	last_name: "",
	email: "",
	phone: "",
	address: "",
	id_proof_type: "",
	id_proof_number: ""
};

function GuestManager({ onMutate }) {
	const [guests, setGuests] = useState([]);
	const [form, setForm] = useState(initialForm);
	const [error, setError] = useState("");

	const loadGuests = async () => {
		const response = await api.get("/guests");
		setGuests(response.data);
	};

	useEffect(() => {
		loadGuests();
	}, []);

	const handleChange = (event) => {
		const { name, value } = event.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");

		try {
			await api.post("/guests", form);
			setForm(initialForm);
			await loadGuests();
			onMutate();
		} catch (err) {
			setError(err.response?.data?.error || "Failed to create guest");
		}
	};

	return (
		<section className="card">
			<h2>Guest Management</h2>
			<form className="stack" onSubmit={handleSubmit}>
				<div className="row">
					<input name="first_name" value={form.first_name} onChange={handleChange} placeholder="First name" required />
					<input name="last_name" value={form.last_name} onChange={handleChange} placeholder="Last name" required />
				</div>
				<div className="row">
					<input name="email" value={form.email} onChange={handleChange} placeholder="Email" required />
					<input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone" />
				</div>
				<input name="address" value={form.address} onChange={handleChange} placeholder="Address" />
				<div className="row">
					<input name="id_proof_type" value={form.id_proof_type} onChange={handleChange} placeholder="ID proof type" />
					<input name="id_proof_number" value={form.id_proof_number} onChange={handleChange} placeholder="ID proof number" />
				</div>
				<button type="submit">Add Guest</button>
			</form>
			{error && <p className="error-text">{error}</p>}

			<div className="table-wrap">
				<table>
					<thead>
						<tr>
							<th>ID</th>
							<th>Name</th>
							<th>Email</th>
							<th>Phone</th>
						</tr>
					</thead>
					<tbody>
						{guests.map((guest) => (
							<tr key={guest.guest_id}>
								<td>{guest.guest_id}</td>
								<td>{guest.first_name} {guest.last_name}</td>
								<td>{guest.email}</td>
								<td>{guest.phone || "-"}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
}

export default GuestManager;
