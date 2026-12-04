import React from "react";

import Navbar from "../../components/Navbar/Navbar";
import Hero from "../../components/Hero/Hero";
import About from "../../components/About/About";
import Menu from "../../components/Menu/Menu";

import Chef from "../../components/Chef/Chef";
import Gallery from "../../components/Gallery/Gallery";
import Reservation from "../../components/Reservation/Reservation";
import Footer from "../../components/Footer/Footer";

import "./Home.css";
import Story from "../../components/Story/Story";
import Testimonials from "../../components/Testinomial/Testimonials";
import Location from "../../components/Location/Location";

function Home() {
  return (
    <div className="home-page">

      <Navbar />

      <Hero />

      <About />

      <Menu />

      <Story/>

      <Chef />

      <Gallery />
      <Testimonials/>

      <Reservation />
      <Location/>

      <Footer />

    </div>
  );
}

export default Home;