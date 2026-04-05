import { useState } from "react";
import Dashboard from "./components/Dashboard";
import GuestManager from "./components/GuestManager";
import RoomManager from "./components/RoomManager";
import ReservationForm from "./components/ReservationForm";
import PaymentManager from "./components/PaymentManager";

function App() {
	const [refreshToken, setRefreshToken] = useState(0);

	const triggerRefresh = () => {
		setRefreshToken((prev) => prev + 1);
	};

	return (
		<div className="page-shell">
			<header className="hero">
				<p className="eyebrow">Hotel Reservation System</p>
				<h1>Operations Control Panel</h1>
				<p>
					Manage guests, rooms, reservations, and payments from a unified dashboard powered by
					React, Flask, and MySQL.
				</p>
			</header>

			<Dashboard refreshToken={refreshToken} />

			<section className="grid two-up">
				<GuestManager onMutate={triggerRefresh} />
				<RoomManager onMutate={triggerRefresh} />
			</section>

			<section className="grid two-up">
				<ReservationForm onMutate={triggerRefresh} />
				<PaymentManager onMutate={triggerRefresh} />
			</section>
		</div>
	);
}

export default App;
