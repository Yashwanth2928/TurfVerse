
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X, UserRound, Sun, Moon } from "lucide-react";
import supabase from "../supabase";
import NotificationBell from "./NotificationBell";

function Navbar({ theme, toggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const loadUser = async (sessionUser) => {
      setUser(sessionUser ?? null);
      setRole(null);

      if (!sessionUser) return;

      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", sessionUser.id)
        .maybeSingle();

      if (!error) {
        setRole(data?.role ?? "user");
      } else {
        console.error("Unable to load user role:", error.message);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      loadUser(data.session?.user);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      loadUser(session?.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setRole(null);
    closeMenu();
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        <span className="logo-icon">⚽</span>
        <span>
          Turf<span className="logo-green">Verse</span>
        </span>
      </Link>

      <div className="nav-links">
        <Link to="/" onClick={closeMenu}>Home</Link>
        <a href="/#about">About</a>
        <a href="/#services">Services</a>
        <a href="/#turfs">Explore Turfs</a>
        <Link to="/my-bookings">My Bookings</Link>
        <Link to="/refreshments" onClick={closeMenu}>Refreshments</Link>

        {user && role === "admin" && (
          <Link to="/admin" onClick={closeMenu}>
            Admin Dashboard
          </Link>
        )}
      </div>

      <div className="nav-actions">
        {user && <NotificationBell />}

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          title="Switch theme"
        >
          {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        {user ? (
          <>
            <span className="login-link">
              <UserRound size={17} />
              {user.email}
            </span>
            <button className="register-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-link">
              <UserRound size={17} />
              Login
            </Link>
            <Link to="/register" className="register-btn">
              Sign Up
            </Link>
          </>
        )}
      </div>

      <button
        className="mobile-menu"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      {menuOpen && (
        <div className="mobile-nav-links">
          <Link to="/" onClick={closeMenu}>Home</Link>
          <Link to="/my-bookings" onClick={closeMenu}>My Bookings</Link>
          <a href="/#about" onClick={closeMenu}>About</a>
          <a href="/#services" onClick={closeMenu}>Services</a>
          <a href="/#turfs" onClick={closeMenu}>Explore Turfs</a>
          <Link to="/refreshments" onClick={closeMenu}>Refreshments</Link>

          {user && role === "admin" && (
            <Link to="/admin" onClick={closeMenu}>
              🛠️ Admin Dashboard
            </Link>
          )}

          <button onClick={toggleTheme}>
            {theme === "light" ? "Dark Mode 🌙" : "Light Mode ☀️"}
          </button>

          {user ? (
            <>
              <span>{user.email}</span>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>Login</Link>
              <Link to="/register" onClick={closeMenu}>Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
