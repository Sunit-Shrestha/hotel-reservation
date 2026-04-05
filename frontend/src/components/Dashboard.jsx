import { useEffect, useState } from "react";
import api from "../api/axios";

function Dashboard({ refreshToken }) {
	const [stats, setStats] = useState({
		active_reservations: 0,
		available_rooms: 0,
		total_guests: 0,
		recent_payments_total: 0
	});

	useEffect(() => {
		const fetchStats = async () => {
			const response = await api.get("/dashboard/stats");
			setStats(response.data);
		};

		fetchStats();
	}, [refreshToken]);

	return (
		<section className="card">
			<h2>Dashboard</h2>
			<div className="stats-grid">
				<article className="stat-tile">
					<h3>{stats.active_reservations}</h3>
					<p>Active Reservations</p>
				</article>
				<article className="stat-tile">
					<h3>{stats.available_rooms}</h3>
					<p>Available Rooms</p>
				</article>
				<article className="stat-tile">
					<h3>{stats.total_guests}</h3>
					<p>Registered Guests</p>
				</article>
				<article className="stat-tile">
					<h3>NPR {Number(stats.recent_payments_total || 0).toLocaleString()}</h3>
					<p>Completed Payments</p>
				</article>
			</div>
		</section>
	);
}

export default Dashboard;
