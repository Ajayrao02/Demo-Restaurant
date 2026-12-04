import { Link } from "react-router-dom";
import { RESTAURANT_INFO } from "../../utils/restaurantData";
import "./Footer.css";

function Footer() {
  const { address, contact, tagline } = RESTAURANT_INFO;
  const telHref = `tel:${contact.listedPhone.replace(/\s+/g, "")}`;

  return (
    <footer className="footer-section">
      <div className="footer-container">
        
        {/* Brand Column */}
        <div className="footer-col brand-col">
          <h3 className="footer-logo">
            MAISON<span>.</span>
          </h3>
          <p className="footer-tagline">
            {tagline}
          </p>
        </div>

        {/* Explore Links */}
        <div className="footer-col">
          <span className="footer-heading">EXPLORE</span>
          <ul className="footer-links">
            <li><Link to="/#menu">Menu</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/#chef">Our Chef</Link></li>
            <li><Link to="/#gallery">Gallery</Link></li>
          </ul>
        </div>

        {/* Visit Details */}
        <div className="footer-col">
          <span className="footer-heading">VISIT</span>
          <ul className="footer-info">
            <li>{address.street}</li>
            <li>{address.city}, {address.country}</li>
            <li>
              <a href={telHref} className="footer-contact-link">
                {contact.listedPhone}
              </a>
            </li>
          </ul>
        </div>

        {/* Social / Follow Links */}
        <div className="footer-col">
          <span className="footer-heading">FOLLOW</span>
          <ul className="footer-links">
            <li>
              <a href="https://instagram.com" target="_blank" rel="noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <a href="https://facebook.com" target="_blank" rel="noreferrer">
                Facebook
              </a>
            </li>
            <li>
              <a href="https://google.com" target="_blank" rel="noreferrer">
                Google
              </a>
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom Sub-bar */}
      <div className="footer-bottom-bar">
        <div className="footer-bottom-inner">
          <p className="copyright-text">
            &copy; 2026 Maison Restaurant. All rights reserved.
          </p>
          <p className="location-bottom-text">
            Fine Dining &bull; New Delhi
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;