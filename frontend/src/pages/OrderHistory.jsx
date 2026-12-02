
import { useEffect, useState } from "react";
import supabase from "../supabase";
import {
  ShoppingBag,
  CalendarDays,
  Package,
  IndianRupee,
  CheckCircle,
  Clock,
  Receipt
} from "lucide-react";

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

  if (loading) {
    return <div className="order-loading">Loading your orders...</div>;
  }

  return (
    <div className="order-history-page">
      <div className="order-hero">
        <div className="order-hero-icon">
          <ShoppingBag size={35} />
        </div>
        <h1>My Order History</h1>
        <p>Your refreshments, all in one place.</p>
        <div className="order-count">
          {orders.length} {orders.length === 1 ? "Order" : "Orders"}
        </div>
      </div>

      {message && <p className="order-message">{message}</p>}

      {orders.length === 0 && !message && (
        <div className="empty-orders">
          <Package size={55} />
          <h2>No orders yet!</h2>
          <p>Your refreshment orders will appear here.</p>
        </div>
      )}

      <div className="orders-container">
        {orders.map((order) => (
          <div className="order-card" key={order.id}>
            <div className="order-card-header">
              <div>
                <span className="order-label">ORDER ID</span>
                <h3>#{order.id.slice(0, 8).toUpperCase()}</h3>
              </div>

              <span className={`order-status ${order.status}`}>
                {order.status === "completed" ? (
                  <CheckCircle size={15} />
                ) : (
                  <Clock size={15} />
                )}
                {order.status}
              </span>
            </div>

            <div className="order-date">
              <CalendarDays size={16} />
              {new Date(order.created_at).toLocaleString()}
            </div>

            <div className="order-items-heading">
              <Receipt size={18} />
              Order Items
            </div>

            <div className="order-items-list">
              {order.order_items?.map((item) => (
                <div className="order-item" key={item.id}>
                  <div className="order-item-icon">
                    <Package size={20} />
                  </div>

                  <div className="order-item-info">
                    <strong>
                      {item.refreshments?.name || "Refreshment"}
                    </strong>
                    <span>Quantity: {item.quantity}</span>
                  </div>

                  <strong className="order-item-price">
                    ₹{item.unit_price * item.quantity}
                  </strong>
                </div>
              ))}
            </div>

            <div className="order-total">
              <div>
                <span>Total Amount</span>
                <small>Including all items</small>
              </div>

              <h2>
                <IndianRupee size={22} />
                {order.total_price}
              </h2>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default OrderHistory;
