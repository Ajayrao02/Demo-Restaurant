import React from "react";
import "./Chef.css";
import chefImg from "../../assets/images/chef1.jpg";

function Chef() {
  return (
    <section className="chef-section" id="chef">
      <div className="chef-container">
        
        {/* Left: Chef Portrait with Copper Glow Frame */}
        <div className="chef-image-column">
          <div className="chef-image-frame">
            <img
              src={chefImg}
              alt="Chef Arjun Mehta plating in the kitchen"
              className="chef-image"
            />
          </div>
        </div>

        {/* Right: Editorial Story & Signature */}
        <div className="chef-content-column">
          <span className="chef-kicker">MEET THE CHEF</span>

          <h2 className="chef-heading">
            Crafted by
            <br />
            <span className="chef-name-italic">Chef Arjun Mehta.</span>
          </h2>

          <div className="chef-bio">
            <p>
              With more than two decades in professional kitchens, Chef Arjun
              brings together classical European techniques and the ingredients
              of modern India.
            </p>
            <p>
              His cooking is precise without being complicated — allowing every
              ingredient to speak for itself.
            </p>
          </div>

          <div className="chef-signature">
            <span>Arjun Mehta</span>
          </div>
        </div>

      </div>
    </section>
  );
}

export default Chef;