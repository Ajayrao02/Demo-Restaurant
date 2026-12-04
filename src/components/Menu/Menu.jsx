import { useState } from "react";
import { MENU_CATEGORIES, formatINR } from "../../utils/restaurantData";
import "./Menu.css";

function Menu() {
  const [activeTab, setActiveTab] = useState("All");

  const categories = ["All", ...MENU_CATEGORIES.map((group) => group.category)];

  const filteredCategories =
    activeTab === "All"
      ? MENU_CATEGORIES
      : MENU_CATEGORIES.filter((group) => group.category === activeTab);

  return (
    <section className="menu-section" id="menu">
      <div className="menu-container">
        
        {/* Left Side: Sticky Intro & Filtering */}
        <aside className="menu-left-panel">
          <div className="menu-sticky-box">
            <span className="menu-kicker">SEASONAL SELECTION</span>
            <h2 className="menu-main-title">
              The
              <br />
              <span className="menu-title-italic">menu.</span>
            </h2>

            <p className="menu-intro-text">
              Our menu changes with the seasons, allowing our kitchen to work with
              the purest and freshest local harvests.
            </p>

            {/* Category Filter Pills */}
            <div className="category-filter-nav">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`category-pill ${activeTab === cat ? "active" : ""}`}
                  onClick={() => setActiveTab(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="menu-disclaimer">
              <span className="bullet-dot"></span>
              Prices are in INR and subject to seasonal market availability.
            </div>
          </div>
        </aside>

        {/* Right Side: Categorized Menu Listing */}
        <div className="menu-right-panel">
          {filteredCategories.map((group) => (
            <div key={group.category} className="menu-category-group">
              <div className="category-header">
                <h3 className="category-title">{group.category}</h3>
                <div className="category-divider-line"></div>
              </div>

              <div className="items-wrapper">
                {group.items.map((item) => (
                  <article key={item.id} className="menu-card-item">
                    <div className="item-top-row">
                      <div className="name-and-tag">
                        <h4 className="item-name">{item.name}</h4>
                        {item.tag && <span className="item-tag">{item.tag}</span>}
                      </div>

                      {/* Connecting decorative dots line */}
                      <span className="dots-leader" aria-hidden="true"></span>

                      <span className="item-price">{formatINR(item.price)}</span>
                    </div>

                    <p className="item-description">{item.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}

          {/* Download PDF / Inquire Bar */}
          <div className="menu-bottom-cta">
            <div className="cta-inner">
              <div className="cta-text">
                <h5>Special Dietary Requirements?</h5>
                <p>Our culinary team is glad to tailor multi-course vegan or allergy-free pairings.</p>
              </div>
              <a href="#reservation" className="inquire-btn">
                SPEAK TO OUR CHEF
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export default Menu;
