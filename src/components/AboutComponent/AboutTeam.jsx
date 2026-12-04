import "./AboutTeam.css";

import chefOneImg from "../../assets/images/chef1.jpg";
import chefTwoImg from "../../assets/images/chef2.jpg";
import diningImg from "../../assets/images/chef3.jpg";

const teamMembers = [
  {
    id: 1,
    name: "Arjun Mehta",
    role: "CHEF PATRON",
    bio: "Two decades across classical European and modern Indian kitchens, guiding Maison's seasonal tasting philosophy.",
    image: chefOneImg,
  },
  {
    id: 2,
    name: "Nandini Kapoor",
    role: "HEAD OF PASTRY & LARDER",
    bio: "Crafts fermented breads, cultured butters, and botanical desserts rooted in regional orchard harvests.",
    image: chefTwoImg,
  },
  {
    id: 3,
    name: "Rohan Sengupta",
    role: "HEAD SOMMELIER & MAÎTRE D'",
    bio: "Curates Maison's 240-label cellar and leads a dining room team devoted to quiet, attentive hospitality.",
    image: diningImg,
  },
];

function AboutTeam() {
  return (
    <section className="about-team-section" id="team">
      <div className="about-team-container">
        <div className="about-team-header">
          <span className="about-team-kicker">THE PEOPLE</span>
          <h2 className="about-team-title">Artisans behind the evening.</h2>
          <p className="about-team-subtitle">
            Every service is a collaboration between the hearth, the pastry
            table, and the cellar.
          </p>
        </div>

        <div className="about-team-grid">
          {teamMembers.map((member) => (
            <article className="team-card" key={member.id}>
              <div className="team-image-box">
                <img
                  src={member.image}
                  alt={member.name}
                  className="team-image"
                />
              </div>
              <div className="team-card-body">
                <span className="team-role">{member.role}</span>
                <h3 className="team-name">{member.name}</h3>
                <p className="team-bio">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AboutTeam;