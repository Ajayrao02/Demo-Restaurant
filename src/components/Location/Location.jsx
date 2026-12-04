import { RESTAURANT_INFO } from "../../utils/restaurantData";
import "./Location.css";

function LocationSection() {
  const { address, schedule, contact } = RESTAURANT_INFO;
  const telHref = `tel:${contact.listedPhone.replace(/\s+/g, "")}`;

  return (
    <section className="location-section" id="contact">
      <div className="location-container">
        
        {/* Left Column: Information */}
        <div className="location-info-col">
          <div className="info-inner-wrapper">
            <h2 className="location-heading">
              Find
              <br />
              <span className="location-heading-italic">Maison.</span>
            </h2>

            <div className="location-details">
              <div className="detail-block">
                <span className="detail-label">ADDRESS</span>
                <p className="detail-value">
                  {address.street},
                  <br />
                  {address.city}, {address.country}
                </p>
              </div>

              <div className="detail-block">
                <span className="detail-label">OPENING HOURS</span>
                <p className="detail-value">
                  {schedule.openingDaysDisplay.replace(" to ", " — ")}
                  <br />
                  {schedule.openingHoursDisplay.replace(" to ", " — ")}
                </p>
              </div>

              <div className="detail-block">
                <span className="detail-label">CONTACT</span>
                <p className="detail-value">
                  <a href={telHref} className="contact-link">
                    {contact.listedPhone}
                  </a>
                  <br />
                  <a href={`mailto:${contact.listedEmail}`} className="contact-link">
                    {contact.listedEmail}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Full Equal Height Map */}
        <div className="location-map-col">
          <div className="map-frame">
            <iframe
              title="Maison Location Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14008.283151817478!2d77.2140!3d28.6280!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cfd37b8a87b3b%3A0xb304b78c807b0451!2sConnaught%20Place%2C%20New%20Delhi%2C%20Delhi!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>

            {/* Custom Floating Pin Card */}
            <div className="map-center-badge">
              <span className="badge-kicker">VISIT US</span>
              <h4 className="badge-title">Maison · Park Street</h4>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export default LocationSection;