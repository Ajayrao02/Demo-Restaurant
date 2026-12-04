import React, { useState } from "react";
import "./Gallery.css";

// Apne images ko assets folder se import karein:
// Agar abhi exact files nahi hain toh placeholder URL kaam karega
import gal1 from "../../assets/images/hero2.webp"; // Tall dish image
import gal2 from "../../assets/images/story3.jpg"; // Terrace dining
import gal3 from "../../assets/images/about2.webp";  // Chef / Kitchen
import gal4 from "../../assets/images/her01.webp"; // Plating / Table
import gal5 from "../../assets/images/story2.jpg"; // room / Interior

const galleryItems = [
  {
    id: 1,
    img: gal1,
    title: "Signature Plating",
    category: "Culinary Art",
    spanClass: "grid-tall",
  },
  {
    id: 2,
    img: gal2,
    title: "Lakeside Terrace",
    category: "Ambience",
    spanClass: "grid-standard",
  },
  {
    id: 3,
    img: gal3,
    title: "Open Hearth Kitchen",
    category: "Behind the Scenes",
    spanClass: "grid-standard",
  },
  {
    id: 4,
    img: gal4,
    title: "Wine Pairing Table",
    category: "Experience",
    spanClass: "grid-standard",
  },
  {
    id: 5,
    img: gal5,
    title: "Private Dining Suite",
    category: "Spaces",
    spanClass: "grid-standard",
  },
];

function Gallery() {
  const [selectedImg, setSelectedImg] = useState(null);

  return (
    <section className="gallery-section" id="gallery">
      <div className="gallery-container">
        
        {/* Section Header */}
        <div className="gallery-header">
          <span className="gallery-kicker">MOMENTS & SPACES</span>
          <h2 className="gallery-title">
            A taste of <span className="gallery-title-italic">Maison.</span>
          </h2>
          <p className="gallery-subtitle">
            Glimpses into our dining room, craft kitchen, and the shared
            evenings that define us.
          </p>
        </div>

        {/* Bento Mosaic Grid */}
        <div className="gallery-bento-grid">
          {galleryItems.map((item) => (
            <div
              key={item.id}
              className={`gallery-card ${item.spanClass}`}
              onClick={() => setSelectedImg(item)}
            >
              <div className="gallery-img-wrapper">
                <img src={item.img} alt={item.title} className="gallery-img" />
              </div>

              {/* Hover Overlay */}
              <div className="gallery-overlay">
                <span className="overlay-category">{item.category}</span>
                <h4 className="overlay-title">{item.title}</h4>
                <span className="overlay-icon">+</span>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Lightbox Modal */}
      {selectedImg && (
        <div className="lightbox-backdrop" onClick={() => setSelectedImg(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="lightbox-close-btn"
              onClick={() => setSelectedImg(null)}
            >
              ✕
            </button>
            <img
              src={selectedImg.img}
              alt={selectedImg.title}
              className="lightbox-img"
            />
            <div className="lightbox-caption">
              <span>{selectedImg.category}</span>
              <h3>{selectedImg.title}</h3>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Gallery;