import React, { useState } from "react";
import "./About.css";

// Apne images ke exact path yahan import karein:
import ribeyeImg from "../../assets/images/about4.webp";
import risottoImg from "../../assets/images/about1.webp";
import scallopsImg from "../../assets/images/about2.webp";

const menuItems = [
  {
    id: 1,
    title: "Charcoal Ribeye",
    desc: "28-day dry-aged prime beef, smoked potato, roasted shallot and our signature red wine jus.",
    subText: "Dry-aged prime beef · 28 days",
    price: "₹2,850",
    image: ribeyeImg,
  },
  {
    id: 2,
    title: "Truffle Risotto",
    desc: "Acquerello carnaroli rice, black winter truffle, aged parmesan crisp and emulsified butter.",
    subText: "Wild mushroom · parmesan · black truffle",
    price: "₹1,650",
    image: risottoImg,
  },
  {
    id: 3,
    title: "Seared Scallops",
    desc: "Pan-seared Atlantic scallops, cauliflower purée, caper raisin emulsion, brown butter.",
    subText: "Cauliflower · brown butter · capers",
    price: "₹1,450",
    image: scallopsImg,
  },
];

function About() {
  const [activeDish, setActiveDish] = useState(menuItems[2]); // default Seared Scallops

  return (
    <section className="about-section" id="about">
      <div className="about-container">
        {/* Header */}
        <div className="about-header">
          <span className="about-badge">THE MAISON EXPERIENCE</span>
          <h2 className="about-title">Our signature table.</h2>
          <p className="about-subtitle">
            A selection of dishes that define our kitchen — carefully sourced,
            simply prepared and beautifully presented.
          </p>
        </div>

        {/* Content Grid */}
        <div className="about-grid">
          {/* Left: Dynamic Image Box */}
          <div className="dish-card">
            <div className="chef-badge">CHEF'S SIGNATURE</div>
            <div className="dish-img-box">
              <img
                key={activeDish.id}
                src={activeDish.image}
                alt={activeDish.title}
                className="dish-image fade-in-image"
              />
            </div>
          </div>

          {/* Right: Info and Interactive List */}
          <div className="dish-info-panel">
            {/* Active Highlight Dish Details */}
            <div className="active-dish-box" key={`info-${activeDish.id}`}>
              <h3 className="active-dish-title fade-text">{activeDish.title}</h3>
              <p className="active-dish-desc fade-text">{activeDish.desc}</p>
            </div>

            {/* Dishes Interactive List */}
            <div className="dish-list">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className={`dish-row ${
                    activeDish.id === item.id ? "active" : ""
                  }`}
                  onMouseEnter={() => setActiveDish(item)}
                  onClick={() => setActiveDish(item)}
                >
                  <div className="dish-main">
                    <h4 className="dish-name">{item.title}</h4>
                    <span className="dish-sub">{item.subText}</span>
                  </div>
                  <div className="dish-price">{item.price}</div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="about-cta">
              <a href="#menu" className="view-menu-btn">
                VIEW FULL MENU <span>→</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;