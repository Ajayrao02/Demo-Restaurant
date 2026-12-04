import React from "react";
import { Link } from "react-router-dom";
import "./AboutHero.css";

const heritageStats = [
  { label: "ESTABLISHED", value: "1998 · New Delhi" },
  { label: "CULINARY FOCUS", value: "Seasonal European & Indian" },
  { label: "DINING ROOM", value: "42 Intimate Covers" },
  { label: "ADDRESS", value: "18 Park Street" },
];

function AboutHero() {
  return (
    <section className="about-page-hero">
      <div className="about-hero-overlay" />

      <div className="about-hero-content">
        <div className="about-breadcrumb">
          <Link to="/">HOME</Link>
          <span>/</span>
          <span className="current">ABOUT</span>
        </div>

        <span className="about-hero-kicker">THE STORY OF MAISON</span>

        <h1 className="about-hero-title">
          Where heritage meets the <span className="italic-gold">modern table.</span>
        </h1>

        <p className="about-hero-desc">
          Founded in 1998 on Park Street, Maison was built on a quiet conviction:
          that great dining is never rushed, every ingredient carries a story, and
          warmth at the table matters as much as precision on the plate.
        </p>

        <div className="about-hero-actions">
          <a href="#philosophy" className="about-hero-btn-solid">
            OUR PHILOSOPHY
          </a>
          <Link to="/#reservation" className="about-hero-btn-outline">
            RESERVE A TABLE
          </Link>
        </div>
      </div>

      <div className="about-hero-stats-bar">
        {heritageStats.map((stat, idx) => (
          <React.Fragment key={stat.label}>
            <div className="about-stat-item">
              <span className="about-stat-label">{stat.label}</span>
              <p className="about-stat-value">{stat.value}</p>
            </div>
            {idx < heritageStats.length - 1 && (
              <div className="about-stat-divider" />
            )}
          </React.Fragment>
        ))}
      </div>
    </section>
  );
}

export default AboutHero;