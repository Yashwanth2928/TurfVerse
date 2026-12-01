import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import supabase from "../supabase";

function Auth() {
  const location = useLocation();
  const isLogin = location.pathname === "/login";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        setMessage("Login successful!");
        navigate("/");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Registration successful!");
          navigate("/");
        } else {
          setMessage("Registration successful! Check your email to verify your account.");
        }
      }
    } catch (error) {
      setMessage(error.message);
    }

    setLoading(false);
  };

  return (
    <div style={{ maxWidth: "420px", margin: "70px auto", padding: "30px", background: "#111827", color: "white", borderRadius: "12px" }}>
      <h2>{isLogin ? "Welcome Back" : "Create Account"}</h2>
      <p>{isLogin ? "Login to TurfVerse" : "Register for TurfVerse"}</p>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ width: "100%", padding: "12px", margin: "12px 0", boxSizing: "border-box" }}
        />

        <input
          type="password"
          placeholder="Password (minimum 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          style={{ width: "100%", padding: "12px", margin: "12px 0", boxSizing: "border-box" }}
        />

        <button type="submit" disabled={loading} style={{ width: "100%", padding: "12px", marginTop: "15px", cursor: "pointer" }}>
          {loading ? "Please wait..." : isLogin ? "Login" : "Register"}
        </button>
      </form>

      {message && <p>{message}</p>}

      <p style={{ textAlign: "center", marginTop: "20px" }}>
  {isLogin
    ? "Don't have an account?"
    : "Already have an account?"}

  <button
    type="button"
    onClick={() => {
      setMessage("");
      navigate(isLogin ? "/register" : "/login");
    }}
    style={{
      background: "none",
      border: "none",
      color: "#38bdf8",
      fontWeight: "600",
      cursor: "pointer",
      marginLeft: "6px"
    }}
  >
    {isLogin ? "Sign Up" : "Login"}
  </button>
</p>
    </div>
  );
}

export default Auth;
