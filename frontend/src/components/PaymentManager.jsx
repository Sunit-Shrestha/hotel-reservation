import { useEffect, useState } from "react";
import api from "../api/axios";

const initialForm = {
	reservation_id: "",
	status: "pending",
	transaction_id: "",
	method: "card",
	amount: ""
};

function PaymentManager({ onMutate }) {
	const [payments, setPayments] = useState([]);
	const [reservations, setReservations] = useState([]);
	const [statusFilter, setStatusFilter] = useState("all");
	const [form, setForm] = useState(initialForm);
	const [error, setError] = useState("");

	const loadPayments = async () => {
		const response = await api.get("/payments", {
			params: statusFilter === "all" ? {} : { status: statusFilter }
		});
		setPayments(response.data);
	};

	const loadReservations = async () => {
		const response = await api.get("/reservations");
		setReservations(response.data);
	};

	useEffect(() => {
		loadPayments();
		loadReservations();
	}, []);

	useEffect(() => {
		loadPayments();
	}, [statusFilter]);

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");

		try {
			await api.post("/payments", {
				reservation_id: Number(form.reservation_id),
				status: form.status,
				transaction_id: form.transaction_id || null,
				method: form.method,
				amount: Number(form.amount)
			});
			setForm(initialForm);
			await loadPayments();
			onMutate();
		} catch (err) {
			setError(err.response?.data?.error || "Failed to create payment");
		}
	};

	return (
		<section className="card">
			<h2>Payment Management</h2>
			<form className="stack" onSubmit={handleSubmit}>
				<div className="row">
					<select value={form.reservation_id} onChange={(e) => setForm((prev) => ({ ...prev, reservation_id: e.target.value }))} required>
						<option value="">Select reservation</option>
						{reservations.map((reservation) => (
							<option key={reservation.reservation_id} value={reservation.reservation_id}>
								Reservation #{reservation.reservation_id}
							</option>
						))}
					</select>
					<input type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))} placeholder="Amount" required />
				</div>

				<div className="row">
					<select value={form.status} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}>
						<option value="pending">pending</option>
						<option value="completed">completed</option>
						<option value="refunded">refunded</option>
					</select>
					<select value={form.method} onChange={(e) => setForm((prev) => ({ ...prev, method: e.target.value }))}>
						<option value="cash">cash</option>
						<option value="card">card</option>
						<option value="online">online</option>
						<option value="upi">upi</option>
					</select>
				</div>

				<input value={form.transaction_id} onChange={(e) => setForm((prev) => ({ ...prev, transaction_id: e.target.value }))} placeholder="Transaction ID (optional)" />
				<button type="submit">Record Payment</button>
			</form>
			{error && <p className="error-text">{error}</p>}

			<div className="row row-tight">
				<label htmlFor="paymentFilter">Filter:</label>
				<select id="paymentFilter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
					<option value="all">all</option>
					<option value="pending">pending</option>
					<option value="completed">completed</option>
					<option value="refunded">refunded</option>
				</select>
			</div>

			<div className="table-wrap">
				<table>
					<thead>
						<tr>
							<th>ID</th>
							<th>Reservation</th>
							<th>Status</th>
							<th>Method</th>
							<th>Amount</th>
						</tr>
					</thead>
					<tbody>
						{payments.map((payment) => (
							<tr key={payment.payment_id}>
								<td>{payment.payment_id}</td>
								<td>{payment.reservation_id}</td>
								<td>{payment.status}</td>
								<td>{payment.method || "-"}</td>
								<td>NPR {Number(payment.amount || 0).toLocaleString()}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
}

export default PaymentManager;
