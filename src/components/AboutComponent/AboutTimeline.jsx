import "./AboutTimeline.css";
import storyImg from "../../assets/images/story2.jpg";

const milestones = [
  {
    year: "1998",
    title: "The First Twenty Seats",
    text: "Maison opened its doors on Park Street as a quiet, candlelit dining room dedicated to seasonal tasting menus.",
  },
  {
    year: "2008",
    title: "The Charcoal Hearth",
    text: "We rebuilt our kitchen around an open wood-and-charcoal hearth, bringing smoke, sear, and live fire to the forefront.",
  },
  {
    year: "2017",
    title: "Direct Farm Alliances",
    text: "Established year-round partnerships with small organic farms and coastal day-boats across northern and western India.",
  },
  {
    year: "2026",
    title: "A New Chapter",
    text: "Under Chef Arjun Mehta, Maison continues to refine classic craft while welcoming a new generation of guests.",
  },
];

function AboutTimeline() {
  return (
    <section className="about-timeline-section" id="journey">
      <div className="about-timeline-container">
        {/* Left: Editorial Image */}
        <div className="timeline-image-col">
          <div className="timeline-image-wrapper">
            <img
              src={storyImg}
              alt="Maison dining room heritage"
              className="timeline-image"
            />
            <div className="timeline-image-caption">
              <span>18 PARK STREET</span>
              <p>Nearly three decades of quiet hospitality.</p>
            </div>
          </div>
        </div>

        {/* Right: Milestones */}
        <div className="timeline-content-col">
          <div className="timeline-inner">
            <span className="timeline-kicker">OUR JOURNEY</span>
            <h2 className="timeline-heading">
              Twenty-eight years
              <br />
              <span className="timeline-heading-italic">at the table.</span>
            </h2>

            <div className="timeline-list">
              {milestones.map((item) => (
                <div className="timeline-item" key={item.year}>
                  <span className="timeline-year">{item.year}</span>
                  <div className="timeline-item-body">
                    <h3 className="timeline-item-title">{item.title}</h3>
                    <p className="timeline-item-text">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutTimeline;