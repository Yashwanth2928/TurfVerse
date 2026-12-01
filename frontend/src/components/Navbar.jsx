
import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, UserRound } from "lucide-react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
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
        <a href="/#about" onClick={closeMenu}>About</a>
        <a href="/#services" onClick={closeMenu}>Services</a>
        <a href="/#turfs" onClick={closeMenu}>Explore Turfs</a>
        <a href="/#refreshments" onClick={closeMenu}>Refreshments</a>
      </div>

      <div className="nav-actions">
        <Link to="/login" className="login-link">
          <UserRound size={17} />
          Login
        </Link>

        <Link to="/register" className="register-btn">
          Sign Up
        </Link>
      </div>

      <button
        className="mobile-menu"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      {menuOpen && (
        <div className="mobile-nav-links">
          <Link to="/" onClick={closeMenu}>Home</Link>
          <a href="/#about" onClick={closeMenu}>About</a>
          <a href="/#services" onClick={closeMenu}>Services</a>
          <a href="/#turfs" onClick={closeMenu}>Explore Turfs</a>
          <a href="/#refreshments" onClick={closeMenu}>Refreshments</a>
          <Link to="/login" onClick={closeMenu}>Login</Link>
          <Link to="/register" onClick={closeMenu}>Sign Up</Link>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
