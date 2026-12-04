import { Link } from "react-router-dom";
import "./AboutExperience.css";

function AboutExperience() {
  return (
    <section className="about-experience-section">
      <div className="about-experience-container">
        <span className="experience-kicker">JOIN US FOR DINNER</span>
        <h2 className="experience-title">
          An evening set for{" "}
          <span className="experience-italic">unhurried conversation.</span>
        </h2>
        <p className="experience-desc">
          Tuesday through Sunday, 6:00 PM to 11:30 PM at 18 Park Street, New
          Delhi. Experience our seasonal tasting menu or à la carte table.
        </p>

        <div className="experience-actions">
          <Link to="/#reservation" className="experience-btn-solid">
            RESERVE A TABLE
          </Link>
          <Link to="/#menu" className="experience-btn-outline">
            VIEW FULL MENU
          </Link>
        </div>
      </div>
    </section>
  );
}

export default AboutExperience;