
import { useEffect, useState } from "react";
import supabase from "../supabase";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);


useEffect(() => {
  const fetchBookings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      console.log("Logged-in user ID:", user?.id);

      if (!user) {
        setBookings([]);
        return;
      }

      const response = await fetch(
        `https://turfverse-backend.onrender.com/api/bookings/${user.id}`
      );

      const result = await response.json();
      console.log("Bookings API result:", result);

      if (result.success) {
        setBookings(result.data);
      } else {
        console.error(result.message);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchBookings();
}, []);


  if (loading) return <p>Loading bookings...</p>;

  return (
    <div className="my-bookings">
      <h1>My Bookings</h1>

      {bookings.length === 0 ? (
        <p>You haven't made any bookings yet.</p>
      ) : (
        bookings.map((booking) => (
          <div className="booking-card" key={booking.id}>
            <h3>{booking.turfs?.name || "Turf Booking"}</h3>
            <p>Date: {new Date(booking.start_time).toLocaleDateString()}</p>
            <p>Time: {new Date(booking.start_time).toLocaleTimeString()}</p>
            <p>Price: ₹{booking.total_price}</p>
            <p>Status: {booking.status}</p>
          </div>
        ))
      )}
    </div>
  );
}

export default MyBookings;
