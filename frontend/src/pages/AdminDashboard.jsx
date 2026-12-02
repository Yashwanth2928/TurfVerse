
import { useEffect, useState } from "react";
import supabase from "../supabase";
import {
  LayoutDashboard,
  CalendarDays,
  ShoppingBag,
  RefreshCw
} from "lucide-react";

const API = "https://turfverse-backend.onrender.com";

function AdminDashboard() {
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const getHeaders = async () => {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    if (!token) throw new Error("Please log in again.");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    };
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const headers = await getHeaders();

      const [bookingResponse, orderResponse] = await Promise.all([
        fetch(`${API}/api/admin/bookings`, { headers }),
        fetch(`${API}/api/admin/orders`, { headers })
      ]);

      const bookingData = await bookingResponse.json();
      const orderData = await orderResponse.json();

      if (!bookingResponse.ok) {
        throw new Error(bookingData.message || "Could not load bookings");
      }

      if (!orderResponse.ok) {
        throw new Error(orderData.message || "Could not load orders");
      }

      setBookings(bookingData.data || []);
      setOrders(orderData.data || []);
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateStatus = async (type, id, status) => {
    try {
      const headers = await getHeaders();

      const response = await fetch(
        `${API}/api/admin/${type}/${id}/status`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({ status })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Status update failed");
      }

      setMessage("Status updated successfully!");
      fetchData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (loading) {
    return <div className="admin-page">Loading dashboard...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <p>CONTROL CENTER</p>
          <h1><LayoutDashboard size={30} /> Admin Dashboard</h1>
          <span>Manage TurfVerse bookings and orders</span>
        </div>

        <button onClick={fetchData} className="admin-refresh">
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {message && <p className="admin-message">{message}</p>}

      <div className="admin-stats">
        <div className="admin-stat">
          <CalendarDays size={28} />
          <h2>{bookings.length}</h2>
          <p>Total Bookings</p>
        </div>

        <div className="admin-stat">
          <ShoppingBag size={28} />
          <h2>{orders.length}</h2>
          <p>Total Orders</p>
        </div>
      </div>

      <section className="admin-section">
        <h2><CalendarDays /> All Bookings</h2>

        {bookings.length === 0 ? (
          <p>No bookings found.</p>
        ) : (
          bookings.map((booking) => (
            <div className="admin-card" key={booking.id}>
              <div>
                <h3>{booking.turfs?.name || "Turf Booking"}</h3>
                <p>Location: {booking.turfs?.location || "N/A"}</p>
                <p>Booking ID: {booking.id}</p>
                <p>Price: ₹{booking.total_price}</p>
                <p>
                  Date: {new Date(booking.start_time).toLocaleString()}
                </p>
                <strong>Status: {booking.status}</strong>
              </div>

              <select
                value={booking.status}
                onChange={(e) =>
                  updateStatus("bookings", booking.id, e.target.value)
                }
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          ))
        )}
      </section>

      <section className="admin-section">
        <h2><ShoppingBag /> All Refreshment Orders</h2>

        {orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          orders.map((order) => (
            <div className="admin-card" key={order.id}>
              <div>
                <h3>Order #{order.id.slice(0, 8)}</h3>
                <p>Order Date: {new Date(order.created_at).toLocaleString()}</p>
                <p>Total: ₹{order.total_price}</p>

                {order.order_items?.map((item) => (
                  <p key={item.id}>
                    {item.refreshments?.name || "Refreshment"} × {item.quantity}
                  </p>
                ))}

                <strong>Status: {order.status}</strong>
              </div>

              <select
                value={order.status}
                onChange={(e) =>
                  updateStatus("orders", order.id, e.target.value)
                }
              >
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;
