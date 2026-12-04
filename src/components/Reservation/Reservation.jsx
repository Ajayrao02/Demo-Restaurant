import { useState } from "react";
import {
  RESTAURANT_INFO,
  getVerifiedContactState,
} from "../../utils/restaurantData";
import {
  getMinReservationDateKolkata,
  validateReservationInput,
} from "../../utils/reservationUtils";
import {
  buildWhatsAppUrl,
  formatPrivateDiningWhatsAppMessage,
  formatReservationWhatsAppMessage,
  getWhatsAppConfig,
} from "../../utils/whatsapp";
import "./Reservation.css";

function Reservation() {
  const minDate = getMinReservationDateKolkata();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    date: "",
    time: "7:00 PM",
    guests: "2 Guests",
  });

  const [errors, setErrors] = useState({});
  const [reviewData, setReviewData] = useState(null);

  const whatsappConfig = getWhatsAppConfig();
  const contactState = getVerifiedContactState();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateReservationInput(formData, {
      requirePhone: true,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      setReviewData(null);
      return;
    }
    setErrors({});
    setReviewData(validation);
  };

  const whatsappUrl =
    reviewData && whatsappConfig.enabled
      ? buildWhatsAppUrl(
          reviewData.isPrivateDining
            ? formatPrivateDiningWhatsAppMessage({
                name: reviewData.normalized.name,
                eventType: "Private Dining (6+ Guests)",
                date: `${reviewData.normalized.date} (${reviewData.normalized.time})`,
                guests: reviewData.normalized.guests,
              })
            : formatReservationWhatsAppMessage(reviewData.normalized)
        )
      : null;

  return (
    <section className="reservation-section" id="reservation">
      <div className="reservation-container">
        
        {/* Left Column: Heading & Description */}
        <div className="reservation-info-col">
          <span className="reservation-kicker">RESERVATIONS</span>

          <h2 className="reservation-title">
            Your table
            <br />
            <span className="reservation-title-italic">is waiting.</span>
          </h2>

          <p className="reservation-desc">
            Join us for an evening of thoughtful food, warm hospitality and
            unforgettable moments. Open {RESTAURANT_INFO.schedule.openingDaysDisplay},{" "}
            {RESTAURANT_INFO.schedule.openingHoursDisplay} IST (Closed Mondays).
          </p>
        </div>

        {/* Right Column: Reservation Form or Review Summary */}
        <div className="reservation-form-col">
          {!reviewData ? (
            <form className="booking-form" onSubmit={handleSubmit} noValidate>
              
              {/* Row 1: Name & Phone */}
              <div className="form-row-two">
                <div className="input-group">
                  <label htmlFor="name">NAME</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                  {errors.name && (
                    <span className="reservation-error-msg">{errors.name}</span>
                  )}
                </div>

                <div className="input-group">
                  <label htmlFor="phone">PHONE</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    placeholder="+91"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                  {errors.phone && (
                    <span className="reservation-error-msg">{errors.phone}</span>
                  )}
                </div>
              </div>

              {/* Row 2: Date & Time */}
              <div className="form-row-two">
                <div className="input-group">
                  <label htmlFor="date">DATE</label>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    min={minDate}
                    value={formData.date}
                    onChange={handleChange}
                    required
                  />
                  {errors.date && (
                    <span className="reservation-error-msg">{errors.date}</span>
                  )}
                </div>

                <div className="input-group">
                  <label htmlFor="time">TIME</label>
                  <select
                    id="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                  >
                    {RESTAURANT_INFO.reservations.slots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  {errors.time && (
                    <span className="reservation-error-msg">{errors.time}</span>
                  )}
                </div>
              </div>

              {/* Row 3: Guests */}
              <div className="form-row-single">
                <div className="input-group">
                  <label htmlFor="guests">GUESTS</label>
                  <select
                    id="guests"
                    name="guests"
                    value={formData.guests}
                    onChange={handleChange}
                  >
                    {RESTAURANT_INFO.reservations.guestOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {errors.guests && (
                    <span className="reservation-error-msg">{errors.guests}</span>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="form-btn-wrap">
                <button type="submit" className="reserve-submit-btn">
                  REVIEW RESERVATION REQUEST
                </button>
              </div>
            </form>
          ) : (
            <div className="reservation-review-panel" role="region" aria-label="Reservation inquiry review">
              <h3 className="review-panel-title">
                {reviewData.isPrivateDining
                  ? "Private Dining Inquiry Summary"
                  : "Reservation Request Summary"}
              </h3>

              <div className="review-panel-grid">
                <div className="review-panel-item">
                  <span>NAME</span>
                  <strong>{reviewData.normalized.name}</strong>
                </div>
                <div className="review-panel-item">
                  <span>PHONE</span>
                  <strong>{reviewData.normalized.phone}</strong>
                </div>
                <div className="review-panel-item">
                  <span>DATE</span>
                  <strong>
                    {reviewData.normalized.date} ({reviewData.normalized.weekday})
                  </strong>
                </div>
                <div className="review-panel-item">
                  <span>TIME (IST)</span>
                  <strong>{reviewData.normalized.time}</strong>
                </div>
                <div className="review-panel-item">
                  <span>GUESTS</span>
                  <strong>{reviewData.normalized.guests}</strong>
                </div>
              </div>

              {reviewData.isPrivateDining && (
                <p className="review-panel-note">
                  Parties of 6 or more are coordinated as private dining
                  inquiries by our hospitality team.
                </p>
              )}

              <p className="review-panel-policy">
                {reviewData.confirmationNotice}
              </p>

              {whatsappUrl ? (
                <div className="review-panel-actions">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="reserve-submit-btn review-whatsapp-link"
                  >
                    OPEN WHATSAPP TO SEND INQUIRY
                  </a>
                  <button
                    type="button"
                    className="review-edit-btn"
                    onClick={() => setReviewData(null)}
                  >
                    EDIT DETAILS
                  </button>
                </div>
              ) : (
                <div className="review-unavailable-box">
                  <p className="review-unavailable-title">
                    Online reservation submission is not yet available.
                  </p>
                  <p className="review-unavailable-text">
                    {contactState.verifiedContactStatus
                      ? `Please send your request directly via phone (${contactState.listedPhone}) or email (${contactState.listedEmail}).`
                      : `Automated WhatsApp/online booking is pending owner verification. Your details have been validated locally but not transmitted. Listed contact: ${contactState.listedPhone} · ${contactState.listedEmail}.`}
                  </p>
                  <div className="review-panel-actions">
                    {contactState.hasVerifiedPhone && (
                      <a
                        href={`tel:${contactState.listedPhone.replace(/\s+/g, "")}`}
                        className="reserve-submit-btn review-whatsapp-link"
                      >
                        CALL {contactState.listedPhone}
                      </a>
                    )}
                    <button
                      type="button"
                      className="review-edit-btn"
                      onClick={() => setReviewData(null)}
                    >
                      EDIT DETAILS
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </section>
  );
}

export default Reservation;
