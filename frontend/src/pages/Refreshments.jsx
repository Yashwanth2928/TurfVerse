
import { useEffect, useState } from "react";
import supabase from "../supabase";

function Refreshments() {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    fetch("https://turfverse-backend.onrender.com/api/refreshments")
      .then((res) => res.json())
      .then((result) => {
        if (result.success) setItems(result.data);
      })
      .catch(() => setMessage("Unable to load refreshments."))
      .finally(() => setLoading(false));
  }, []);

  const addToCart = (item) => {
    setMessage("");
    setCart((current) => {
      const existing = current.find((x) => x.id === item.id);

      if (existing) {
        return current.map((x) =>
          x.id === item.id
            ? { ...x, quantity: x.quantity + 1 }
            : x
        );
      }

      return [...current, { ...item, quantity: 1 }];
    });
  };

  const changeQuantity = (id, amount) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const placeOrder = async () => {
    if (cart.length === 0 || placingOrder) return;

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Please login before placing an order.");
      return;
    }

    try {
      setPlacingOrder(true);
      setMessage("");

      const response = await fetch(
        "https://turfverse-backend.onrender.com/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            user_id: user.id,
            items: cart.map((item) => ({
              refreshment_id: item.id,
              quantity: item.quantity
            }))
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Order failed");
      }

      setCart([]);
      setMessage("🎉 Order placed successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return <div className="refresh-loading">🥤 Preparing your refreshments...</div>;
  }

  return (
    <div className="refresh-page">
      <div className="refresh-hero">
        <span className="refresh-tag">⚡ FUEL YOUR GAME</span>
        <h1>Refresh & <span>Recharge.</span></h1>
        <p>Great games deserve great refreshments. Grab your favourites!</p>
        <div className="refresh-hero-bottom">
          <span>🥤 Fresh choices</span>
          <span>⚽ Game-time essentials</span>
          <span>🛒 Easy ordering</span>
        </div>
      </div>

      {message && (
        <div className={`refresh-message ${message.includes("successfully") ? "success" : ""}`}>
          {message}
        </div>
      )}

      <div className="refresh-section-heading">
        <div>
          <span className="refresh-eyebrow">THE REFRESHMENT BAR</span>
          <h2>Pick Your Favourites</h2>
          <p>Something refreshing for every match.</p>
        </div>
        <div className="refresh-cart-count">
          🛒 {cartCount} items
        </div>
      </div>

      <div className="refresh-products">
        {items.map((item, index) => (
          <div className="refresh-product-card" key={item.id}>
            <div className={`refresh-product-art art-${index % 4}`}>
              <span>
                {item.name.toLowerCase().includes("water")
                  ? "💧"
                  : item.name.toLowerCase().includes("juice")
                  ? "🍊"
                  : item.name.toLowerCase().includes("energy")
                  ? "⚡"
                  : "🥤"}
              </span>
              <small>FRESH PICK</small>
            </div>

            <div className="refresh-product-info">
              <h3>{item.name}</h3>
              <p>{item.description}</p>

              <div className="refresh-product-bottom">
                <strong>₹{item.price}</strong>
                <button onClick={() => addToCart(item)}>
                  + Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="refresh-cart-section">
        <div className="refresh-cart-header">
          <div>
            <span className="refresh-eyebrow">YOUR SELECTION</span>
            <h2>🛒 Your Cart</h2>
          </div>
          <span>{cartCount} items</span>
        </div>

        {cart.length === 0 ? (
          <div className="refresh-empty-cart">
            <span>🛍️</span>
            <h3>Your cart is waiting!</h3>
            <p>Add some refreshments to get started.</p>
          </div>
        ) : (
          <div className="refresh-cart-items">
            {cart.map((item) => (
              <div className="refresh-cart-item" key={item.id}>
                <div>
                  <h3>{item.name}</h3>
                  <p>₹{item.price} each</p>
                </div>

                <div className="refresh-quantity">
                  <button onClick={() => changeQuantity(item.id, -1)}>−</button>
                  <strong>{item.quantity}</strong>
                  <button onClick={() => changeQuantity(item.id, 1)}>+</button>
                </div>

                <strong className="refresh-item-total">
                  ₹{item.price * item.quantity}
                </strong>
              </div>
            ))}
          </div>
        )}

        <div className="refresh-checkout">
          <div>
            <span>Total Amount</span>
            <strong>₹{total}</strong>
          </div>

          <button
            onClick={placeOrder}
            disabled={cart.length === 0 || placingOrder}
          >
            {placingOrder ? "Placing Order..." : "Place Order →"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Refreshments;
