import { RESTAURANT_INFO } from "../../utils/restaurantData";
import "./Hero.css";

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <p className="hero-subtitle">FINE DINING — SINCE {RESTAURANT_INFO.established}</p>

        <h1 className="hero-title">
          Where food
          <br />
          becomes <span className="art-text">art.</span>
        </h1>

        <p className="hero-description">
          A refined dining experience built around seasonal ingredients,
          thoughtful cooking and timeless hospitality.
        </p>

        <div className="hero-buttons">
          <a href="#menu" className="btn-solid">
            DISCOVER MENU
          </a>
          <a href="#reservation" className="btn-outline">
            RESERVE TABLE
          </a>
        </div>
      </div>

      {/* Bottom Info Bar (Opening Hours, Location, Reservations) */}
      <div className="hero-info-bar">
        <div className="info-item">
          <span className="info-label">OPENING HOURS</span>
          <p className="info-value">Tue — Sun &bull; 6PM — 11PM</p>
        </div>

        <div className="info-divider"></div>

        <div className="info-item">
          <span className="info-label">LOCATION</span>
          <p className="info-value">
            {RESTAURANT_INFO.address.street}, {RESTAURANT_INFO.address.city}
          </p>
        </div>

        <div className="info-divider"></div>

        <div className="info-item">
          <span className="info-label">RESERVATIONS</span>
          <p className="info-value">{RESTAURANT_INFO.contact.listedPhone}</p>
        </div>
      </div>
    </section>
  );
}

export default Hero;