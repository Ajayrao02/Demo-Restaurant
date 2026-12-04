import React from "react";
import "./Story.css";
import storyImg from "../../assets/images/story1.jpg";

function Story() {
  return (
    <section className="story-section" id="story">
      <div className="story-container">
        
        {/* Left Column: Atmospheric Interior Image */}
        <div className="story-image-col">
          <div className="story-image-wrapper">
            <img
              src={storyImg}
              alt="Maison dining room interior"
              className="story-image"
            />
          </div>
        </div>

        {/* Right Column: Dark Aesthetic Story Content */}
        <div className="story-content-col">
          <div className="story-inner-content">
            <span className="story-kicker">OUR STORY</span>

            <h2 className="story-heading">
              A restaurant
              <br />
              built around
              <br />
              <span className="story-heading-italic">people.</span>
            </h2>

            <div className="story-body-text">
              <p>
                Maison began with a simple idea — create a place where
                exceptional food and genuine hospitality could exist at the same
                table.
              </p>
              <p>
                Since 1998, our kitchen has evolved with the seasons, but our
                philosophy remains unchanged: quality ingredients, honest cooking
                and memorable evenings.
              </p>
            </div>

            <div className="story-cta-box">
              <a href="#reservation" className="story-cta-link">
                PLAN YOUR VISIT
                <span className="cta-arrow">→</span>
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export default Story;