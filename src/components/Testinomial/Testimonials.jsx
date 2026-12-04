import React, { useState, useEffect } from "react";
import "./Testimonials.css";

const reviews = [
  {
    id: 1,
    quote:
      "One of the finest dining experiences in the city. Beautiful food, exceptional service and an atmosphere that makes you want to stay for another glass of wine.",
    author: "RHEA KAPOOR",
    role: "GUEST",
  },
  {
    id: 2,
    quote:
      "Every course was pure artistry on a plate. The charcoal ribeye and truffle risotto are easily among the best dishes I have tasted anywhere in the country.",
    author: "KABIR MALHOTRA",
    role: "FOOD CRITIC",
  },
  {
    id: 3,
    quote:
      "Maison captures the soul of slow hospitality. The lighting, curated pairings, and genuine warmth of the staff make every anniversary and celebration unforgettable.",
    author: "ANANYA SEN",
    role: "REGULAR PATRON",
  },
];

function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto slide every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      handleNext();
    }, 6000);
    return () => clearInterval(timer);
  }, [currentIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === reviews.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="testimonials-section">
      <div className="testimonials-container">
        {/* Background Decorative Quote Mark */}
        <div className="quote-icon">“</div>

        {/* Slider Card */}
        <div className="review-slider">
          <div className="review-content" key={reviews[currentIndex].id}>
            <blockquote className="review-quote">
              “{reviews[currentIndex].quote}”
            </blockquote>

            <div className="review-author-wrap">
              <span className="author-dash">—</span>
              <span className="author-name">
                {reviews[currentIndex].author}
              </span>
              <span className="author-separator">·</span>
              <span className="author-role">
                {reviews[currentIndex].role}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Arrows & Dots */}
        <div className="slider-controls">
          <button
            className="slider-arrow"
            onClick={handlePrev}
            aria-label="Previous review"
          >
            ←
          </button>

          <div className="slider-dots">
            {reviews.map((_, idx) => (
              <button
                key={idx}
                className={`dot ${idx === currentIndex ? "active" : ""}`}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          <button
            className="slider-arrow"
            onClick={handleNext}
            aria-label="Next review"
          >
            →
          </button>
        </div>
      </div>
    </section>
  );
}

export default Testimonials;