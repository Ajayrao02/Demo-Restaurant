import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <header className="navbar-wrapper">
      <nav className="navbar">
        <Link to="/" className="logo">
          MAISON<span>.</span>
        </Link>

        <ul className="nav-links">
          <li>
            <NavLink to="/" end>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/about">About</NavLink>
          </li>
          <li>
            <Link to="/#menu">Menu</Link>
          </li>
          <li>
            <Link to="/#chef">Our Chef</Link>
          </li>
          <li>
            <Link to="/#gallery">Gallery</Link>
          </li>
        </ul>

        <Link to="/#reservation" className="nav-btn">
          RESERVE
        </Link>
      </nav>
    </header>
  );
}

export default Navbar;