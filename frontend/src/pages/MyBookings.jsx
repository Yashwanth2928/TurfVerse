
import { useEffect, useState } from "react";
import supabase from "../supabase";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchBookings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setBookings([]);
        return;
      }

      const response = await fetch(
        `https://turfverse-backend.onrender.com/api/bookings/${user.id}`
      );

      const result = await response.json();

      if (result.success) {
        setBookings(result.data);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setMessage("");

      const { data: { user } } = await supabase.auth.getUser();

      const response = await fetch(
        `https://turfverse-backend.onrender.com/api/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            user_id: user.id
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not cancel booking");
      }

      setMessage("Booking cancelled successfully!");
      await fetchBookings();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <p>Loading bookings...</p>;

  return (
    <div className="my-bookings">
      <h1>My Bookings</h1>

      {message && <p>{message}</p>}

      {bookings.length === 0 ? (
        <p>You haven't made any bookings yet.</p>
      ) : (
        bookings.map((booking) => (
          <div className="booking-card" key={booking.id}>
            <h3>{booking.turfs?.name || "Turf Booking"}</h3>

            <p>
              Date: {new Date(booking.start_time).toLocaleDateString()}
            </p>

            <p>
              Time: {new Date(booking.start_time).toLocaleTimeString()}
            </p>

            <p>Price: ₹{booking.total_price}</p>
            <p>Status: {booking.status}</p>

            {booking.status === "pending" && (
              <button
                onClick={() => handleCancel(booking.id)}
                disabled={cancellingId === booking.id}
              >
                {cancellingId === booking.id
                  ? "Cancelling..."
                  : "Cancel Booking"}
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default MyBookings;
