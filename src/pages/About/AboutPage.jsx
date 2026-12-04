import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import AboutHero from "../../components/AboutComponent/AboutHero";
import AboutPhilosophy from "../../components/AboutComponent/AboutPhilosophy";
import AboutTimeline from "../../components/AboutComponent/AboutTimeline";
import AboutTeam from "../../components/AboutComponent/AboutTeam";
import AboutExperience from "../../components/AboutComponent/AboutExperience";
import "./AboutPage.css";

function AboutPage() {
  return (
    <div className="about-page">
      <Navbar />
      <main>
        <AboutHero />
        <AboutPhilosophy />
        <AboutTimeline />
        <AboutTeam />
        <AboutExperience />
      </main>
      <Footer />
    </div>
  );
}

export default AboutPage;