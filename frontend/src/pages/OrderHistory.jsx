
import { useEffect, useState } from "react";
import supabase from "../supabase";

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
          setMessage("Please login to view your orders.");
          return;
        }

        const response = await fetch(
          `https://turfverse-backend.onrender.com/api/orders/${user.id}`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load orders");
        }

        setOrders(result.data);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) return <p>Loading order history...</p>;

  return (
    <div style={{ padding: "30px", maxWidth: "1000px", margin: "auto" }}>
      <h1>Order History</h1>

      {message && <p>{message}</p>}

      {orders.length === 0 && !message && (
        <p>You haven't placed any orders yet.</p>
      )}

      {orders.map((order) => (
        <div
          key={order.id}
          style={{
            border: "1px solid #ccc",
            borderRadius: "12px",
            padding: "20px",
            marginBottom: "20px"
          }}
        >
          <h3>Order #{order.id.slice(0, 8)}</h3>

          <p>
            Date: {new Date(order.created_at).toLocaleString()}
          </p>

          <p>Status: {order.status}</p>

          <h4>Items</h4>

          {order.order_items?.map((item) => (
            <p key={item.id}>
              {item.refreshments?.name || "Refreshment"} × {item.quantity}
              {" — ₹"}
              {item.unit_price * item.quantity}
            </p>
          ))}

          <h3>Total: ₹{order.total_price}</h3>
        </div>
      ))}
    </div>
  );
}

export default OrderHistory;
