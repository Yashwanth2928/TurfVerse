
import { useEffect, useState } from "react";
import supabase from "../supabase";

function Refreshments() {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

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

  const placeOrder = async () => {
    if (cart.length === 0) return;

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Please login before placing an order.");
      return;
    }

    try {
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
      setMessage("Order placed successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (loading) return <p>Loading refreshments...</p>;

  return (
    <div style={{ padding: "30px", maxWidth: "1100px", margin: "auto" }}>
      <h1>Refreshments</h1>
      <p>Choose your favourite refreshments.</p>

      {message && <p>{message}</p>}

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "20px"
      }}>
        {items.map((item) => (
          <div key={item.id} style={{
            padding: "20px",
            border: "1px solid #ccc",
            borderRadius: "12px"
          }}>
            <h3>{item.name}</h3>
            <p>{item.description}</p>
            <h3>₹{item.price}</h3>
            <button onClick={() => addToCart(item)}>
              Add to Cart
            </button>
          </div>
        ))}
      </div>

      <hr style={{ margin: "30px 0" }} />

      <h2>Your Cart</h2>

      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        cart.map((item) => (
          <div key={item.id} style={{
            display: "flex",
            gap: "15px",
            alignItems: "center",
            marginBottom: "12px"
          }}>
            <span>{item.name} — ₹{item.price}</span>
            <button onClick={() => changeQuantity(item.id, -1)}>
              -
            </button>
            <span>{item.quantity}</span>
            <button onClick={() => changeQuantity(item.id, 1)}>
              +
            </button>
          </div>
        ))
      )}

      <h2>Total: ₹{total}</h2>

      <button
        onClick={placeOrder}
        disabled={cart.length === 0}
      >
        Place Order
      </button>
    </div>
  );
}

export default Refreshments;
