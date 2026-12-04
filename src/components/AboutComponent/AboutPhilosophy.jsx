import { useState } from "react";
import { Link } from "react-router-dom";
import "./AboutPhilosophy.css";

import sourcingImg from "../../assets/images/about3.webp";
import fireImg from "../../assets/images/about4.webp";
import hospitalityImg from "../../assets/images/story3.jpg";

const pillars = [
  {
    id: 1,
    number: "01",
    title: "Seasonal Provenance",
    subtitle: "Small farms · coastal harvests · micro-seasons",
    description:
      "Our menu shifts with the harvest. We partner directly with organic growers in Himachal, day-boat fishermen along the coast, and artisanal dairy producers so every plate begins with peak-season produce.",
    tag: "INGREDIENT FIRST",
    image: sourcingImg,
  },
  {
    id: 2,
    number: "02",
    title: "Ember & Precision",
    subtitle: "Open-hearth charcoal · slow reductions · classical technique",
    description:
      "Classical French discipline meets the primal warmth of live charcoal. Stocks simmer for thirty-six hours, proteins rest over fruitwood embers, and sauces are finished to order for depth without heaviness.",
    tag: "KITCHEN CRAFT",
    image: fireImg,
  },
  {
    id: 3,
    number: "03",
    title: "Unrushed Hospitality",
    subtitle: "Intimate pacing · curated cellar · warm presence",
    description:
      "A great evening is measured in conversation, not table turns. From the first pour of Champagne to the final digestif, our dining room moves at your pace with attentive, unintrusive care.",
    tag: "THE DINING ROOM",
    image: hospitalityImg,
  },
];

function AboutPhilosophy() {
  const [activePillar, setActivePillar] = useState(pillars[0]);

  return (
    <section className="about-philosophy-section" id="philosophy">
      <div className="about-philosophy-container">
        <div className="about-philosophy-header">
          <span className="about-philosophy-badge">OUR PHILOSOPHY</span>
          <h2 className="about-philosophy-title">
            Three pillars of the Maison table.
          </h2>
          <p className="about-philosophy-subtitle">
            Every evening at Maison is shaped by quiet discipline — honest
            ingredients, patient cooking, and a dining room built for
            connection.
          </p>
        </div>

        <div className="about-philosophy-grid">
          {/* Left: Dynamic Image Frame matching Home About Section */}
          <div className="philosophy-card">
            <div className="philosophy-badge">{activePillar.tag}</div>
            <div className="philosophy-img-box">
              <img
                key={activePillar.id}
                src={activePillar.image}
                alt={activePillar.title}
                className="philosophy-image fade-in-pillar"
              />
            </div>
          </div>

          {/* Right: Active Pillar Detail + Interactive Selector */}
          <div className="philosophy-panel">
            <div
              className="active-pillar-box"
              key={`pillar-${activePillar.id}`}
            >
              <h3 className="active-pillar-title fade-pillar-text">
                {activePillar.title}
              </h3>
              <p className="active-pillar-desc fade-pillar-text">
                {activePillar.description}
              </p>
            </div>

            <div className="pillar-list">
              {pillars.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`pillar-row ${
                    activePillar.id === item.id ? "active" : ""
                  }`}
                  onMouseEnter={() => setActivePillar(item)}
                  onClick={() => setActivePillar(item)}
                >
                  <div className="pillar-main">
                    <h4 className="pillar-name">{item.title}</h4>
                    <span className="pillar-sub">{item.subtitle}</span>
                  </div>
                  <div className="pillar-num">{item.number}</div>
                </button>
              ))}
            </div>

            <div className="philosophy-cta">
              <Link to="/#menu" className="philosophy-link-btn">
                EXPLORE SEASONAL MENU <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutPhilosophy;