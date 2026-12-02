
import { useEffect, useState } from "react";
import supabase from "../supabase";
import {
  CalendarDays,
  Clock,
  MapPin,
  Trophy,
  IndianRupee,
  XCircle,
  CheckCircle,
  Ticket
} from "lucide-react";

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

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load bookings");
      }

      setBookings(result.data);
    } catch (error) {
      setMessage(error.message);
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

      if (!user) throw new Error("Please login first.");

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
        throw new Error(result.message || "Cancellation failed");
      }

      setMessage("Booking cancelled successfully!");
      await fetchBookings();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <div className="booking-loading">Loading your bookings...</div>;
  }

  return (
    <div className="my-bookings-page">

      <div className="booking-hero">
        <div className="booking-hero-icon">
          <Ticket size={36} />
        </div>

        <h1>My Bookings</h1>
        <p>Your games, your moments, all in one place.</p>

        <span className="booking-count">
          {bookings.length} {bookings.length === 1 ? "Booking" : "Bookings"}
        </span>
      </div>

      {message && (
        <div className="booking-message">
          {message}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="empty-bookings">
          <Trophy size={55} />
          <h2>No bookings yet!</h2>
          <p>Book your favourite turf and start playing.</p>
        </div>
      ) : (
        <div className="bookings-container">

          {bookings.map((booking) => (
            <div className="booking-card" key={booking.id}>

              <div className="booking-card-header">
                <div>
                  <span className="booking-label">BOOKING ID</span>
                  <h3>#{booking.id.slice(0, 8).toUpperCase()}</h3>
                </div>

                <span className={`booking-status ${booking.status}`}>
                  {booking.status === "cancelled" ? (
                    <XCircle size={15} />
                  ) : booking.status === "confirmed" ? (
                    <CheckCircle size={15} />
                  ) : (
                    <Clock size={15} />
                  )}
                  {booking.status}
                </span>
              </div>

              <div className="booking-turf-name">
                <Trophy size={23} />
                <h2>{booking.turfs?.name || "Turf Booking"}</h2>
              </div>

              <div className="booking-details">

                <div className="booking-detail">
                  <CalendarDays size={19} />
                  <div>
                    <span>Date</span>
                    <strong>
                      {new Date(booking.start_time).toLocaleDateString()}
                    </strong>
                  </div>
                </div>

                <div className="booking-detail">
                  <Clock size={19} />
                  <div>
                    <span>Time</span>
                    <strong>
                      {new Date(booking.start_time).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </strong>
                  </div>
                </div>

                <div className="booking-detail">
                  <MapPin size={19} />
                  <div>
                    <span>Location</span>
                    <strong>
                      {booking.turfs?.location || "Turf location"}
                    </strong>
                  </div>
                </div>

              </div>

              <div className="booking-card-footer">
                <div>
                  <span>Total Amount</span>
                  <h2>
                    <IndianRupee size={21} />
                    {booking.total_price}
                  </h2>
                </div>

                {booking.status === "pending" && (
                  <button
                    className="cancel-booking-btn"
                    onClick={() => handleCancel(booking.id)}
                    disabled={cancellingId === booking.id}
                  >
                    {cancellingId === booking.id
                      ? "Cancelling..."
                      : "Cancel Booking"}
                  </button>
                )}
              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default MyBookings;
