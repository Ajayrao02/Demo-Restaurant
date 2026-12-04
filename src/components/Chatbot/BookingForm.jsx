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

function BookingForm({ onCancel, onComplete }) {
  const minDate = getMinReservationDateKolkata();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    date: minDate,
    time: "7:00 PM",
    guests: "2 Guests",
    specialRequests: "",
  });
  const [errors, setErrors] = useState({});
  const [reviewSummary, setReviewSummary] = useState(null);

  const whatsappConfig = getWhatsAppConfig();
  const contactState = getVerifiedContactState();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleReview = (e) => {
    e.preventDefault();
    const validation = validateReservationInput(formData, {
      requirePhone: false,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setReviewSummary(validation);
  };

  const whatsappMessage = reviewSummary
    ? reviewSummary.isPrivateDining
      ? formatPrivateDiningWhatsAppMessage({
          name: reviewSummary.normalized.name,
          eventType: "Private Dining (6+ Guests)",
          date: `${reviewSummary.normalized.date} (${reviewSummary.normalized.time})`,
          guests: reviewSummary.normalized.guests,
          specialRequests: reviewSummary.normalized.specialRequests,
        })
      : formatReservationWhatsAppMessage(reviewSummary.normalized)
    : "";

  const whatsappUrl =
    reviewSummary && whatsappConfig.enabled
      ? buildWhatsAppUrl(whatsappMessage)
      : null;

  if (reviewSummary) {
    return (
      <div className="maison-workflow-card" role="region" aria-label="Reservation inquiry summary">
        <div className="maison-workflow-header">
          <h4>
            {reviewSummary.isPrivateDining
              ? "Private Dining Inquiry Summary"
              : "Reservation Request Summary"}
          </h4>
          <button
            type="button"
            className="maison-workflow-close"
            onClick={onCancel}
            aria-label="Close reservation form"
          >
            Cancel
          </button>
        </div>

        <dl className="maison-summary-list">
          <div>
            <dt>Name</dt>
            <dd>{reviewSummary.normalized.name}</dd>
          </div>
          {reviewSummary.normalized.phone && (
            <div>
              <dt>Phone</dt>
              <dd>{reviewSummary.normalized.phone}</dd>
            </div>
          )}
          <div>
            <dt>Date</dt>
            <dd>
              {reviewSummary.normalized.date} ({reviewSummary.normalized.weekday})
            </dd>
          </div>
          <div>
            <dt>Time (IST)</dt>
            <dd>{reviewSummary.normalized.time}</dd>
          </div>
          <div>
            <dt>Party Size</dt>
            <dd>{reviewSummary.normalized.guests}</dd>
          </div>
          {reviewSummary.normalized.specialRequests && (
            <div>
              <dt>Notes</dt>
              <dd>{reviewSummary.normalized.specialRequests}</dd>
            </div>
          )}
        </dl>

        {reviewSummary.isPrivateDining && (
          <p className="maison-workflow-notice">
            Parties of 6 or more are handled as private dining inquiries so our
            team can coordinate seating and arrangements.
          </p>
        )}

        <p className="maison-workflow-policy">
          {reviewSummary.confirmationNotice}
        </p>

        {whatsappUrl ? (
          <div className="maison-workflow-actions">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="maison-btn-primary"
              onClick={() =>
                onComplete?.(
                  `Prepared reservation inquiry for ${reviewSummary.normalized.date} at ${reviewSummary.normalized.time} (${reviewSummary.normalized.guests}). Please send it in WhatsApp. ${reviewSummary.confirmationNotice}`
                )
              }
            >
              Send via WhatsApp
            </a>
            <button
              type="button"
              className="maison-btn-secondary"
              onClick={() => setReviewSummary(null)}
            >
              Edit Details
            </button>
          </div>
        ) : (
          <div className="maison-unverified-box">
            <p>
              <strong>Automated submission unavailable:</strong>{" "}
              {whatsappConfig.reason}
            </p>
            <p className="maison-contact-fallback">
              {contactState.verifiedContactStatus
                ? `Please reach Maison directly at ${contactState.listedPhone} or ${contactState.listedEmail}.`
                : `Listed contact details (${contactState.listedPhone} / ${contactState.listedEmail}) are pending owner verification, so your request has not been transmitted online.`}
            </p>
            <div className="maison-workflow-actions">
              <button
                type="button"
                className="maison-btn-secondary"
                onClick={() => setReviewSummary(null)}
              >
                Edit Details
              </button>
              <button
                type="button"
                className="maison-btn-secondary"
                onClick={() =>
                  onComplete?.(
                    `Reservation summary reviewed for ${reviewSummary.normalized.date} at ${reviewSummary.normalized.time} (${reviewSummary.normalized.guests}). Automated online/WhatsApp dispatch is not yet verified. ${reviewSummary.confirmationNotice}`
                  )
                }
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <form
      className="maison-workflow-card"
      onSubmit={handleReview}
      noValidate
      aria-label="Table reservation request form"
    >
      <div className="maison-workflow-header">
        <h4>Request a Table</h4>
        <button
          type="button"
          className="maison-workflow-close"
          onClick={onCancel}
          aria-label="Cancel reservation workflow"
        >
          Cancel
        </button>
      </div>

      <p className="maison-workflow-sub">
        Open Tue–Sun, 6:00 PM – 11:00 PM IST (Closed Mondays).
      </p>

      <div className="maison-field">
        <label htmlFor="chat-res-name">Name *</label>
        <input
          id="chat-res-name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          placeholder="Your full name"
          required
        />
        {errors.name && <span className="maison-field-err">{errors.name}</span>}
      </div>

      <div className="maison-field-row">
        <div className="maison-field">
          <label htmlFor="chat-res-date">Date *</label>
          <input
            id="chat-res-date"
            name="date"
            type="date"
            min={minDate}
            value={formData.date}
            onChange={handleChange}
            required
          />
          {errors.date && <span className="maison-field-err">{errors.date}</span>}
        </div>

        <div className="maison-field">
          <label htmlFor="chat-res-time">Time (IST) *</label>
          <select
            id="chat-res-time"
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
          {errors.time && <span className="maison-field-err">{errors.time}</span>}
        </div>
      </div>

      <div className="maison-field-row">
        <div className="maison-field">
          <label htmlFor="chat-res-guests">Guests *</label>
          <select
            id="chat-res-guests"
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
            <span className="maison-field-err">{errors.guests}</span>
          )}
        </div>

        <div className="maison-field">
          <label htmlFor="chat-res-phone">Phone (optional)</label>
          <input
            id="chat-res-phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+91..."
          />
          {errors.phone && (
            <span className="maison-field-err">{errors.phone}</span>
          )}
        </div>
      </div>

      <div className="maison-field">
        <label htmlFor="chat-res-notes">Special Requirements (optional)</label>
        <input
          id="chat-res-notes"
          name="specialRequests"
          type="text"
          value={formData.specialRequests}
          onChange={handleChange}
          placeholder="Allergies, seating preference, occasion..."
          maxLength={200}
        />
      </div>

      <div className="maison-workflow-actions">
        <button type="submit" className="maison-btn-primary">
          Review Request
        </button>
      </div>
    </form>
  );
}

export default BookingForm;
