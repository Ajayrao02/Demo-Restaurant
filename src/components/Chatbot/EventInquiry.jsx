import { useState } from "react";
import {
  RESTAURANT_INFO,
  getVerifiedContactState,
} from "../../utils/restaurantData";
import {
  getKolkataDateTime,
  getWeekdayForDateString,
} from "../../utils/openingStatus";
import {
  buildWhatsAppUrl,
  formatBirthdayWhatsAppMessage,
  formatPrivateDiningWhatsAppMessage,
  getWhatsAppConfig,
} from "../../utils/whatsapp";

const EVENT_TYPES = [
  "Birthday Celebration",
  "Anniversary Dinner",
  "Family Gathering",
  "Corporate Event",
  "Private Dining",
  "Special Occasion",
];

function EventInquiry({ onCancel, onComplete }) {
  const minDate = getKolkataDateTime().dateString;
  const [formData, setFormData] = useState({
    name: "",
    eventType: "Birthday Celebration",
    date: minDate,
    guests: "8",
    budget: "",
    specialRequests: "",
  });
  const [errors, setErrors] = useState({});
  const [summary, setSummary] = useState(null);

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
    const nextErrors = {};
    const name = formData.name.trim();
    const guestsNum = Number(formData.guests);
    const weekday = getWeekdayForDateString(formData.date);

    if (name.length < 2) {
      nextErrors.name = "Please enter your name.";
    }
    if (!formData.date || !weekday) {
      nextErrors.date = "Please choose a valid event date.";
    } else if (formData.date < minDate) {
      nextErrors.date = "Please select today or a future date.";
    } else if (RESTAURANT_INFO.schedule.closedDays.includes(weekday)) {
      nextErrors.date =
        "Maison is closed on Mondays according to our listed schedule. Please pick Tuesday–Sunday.";
    }
    if (!Number.isFinite(guestsNum) || guestsNum < 1) {
      nextErrors.guests = "Please enter a valid number of guests.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSummary({
      name,
      eventType: formData.eventType,
      date: formData.date,
      weekday,
      guests: `${Math.floor(guestsNum)} Guests`,
      budget: formData.budget.trim(),
      specialRequests: formData.specialRequests.trim(),
    });
  };

  const waText = summary
    ? summary.eventType === "Birthday Celebration"
      ? formatBirthdayWhatsAppMessage(summary)
      : formatPrivateDiningWhatsAppMessage(summary)
    : "";

  const whatsappUrl =
    summary && whatsappConfig.enabled ? buildWhatsAppUrl(waText) : null;

  if (summary) {
    return (
      <div className="maison-workflow-card" role="region" aria-label="Event inquiry summary">
        <div className="maison-workflow-header">
          <h4>Event Inquiry Summary</h4>
          <button
            type="button"
            className="maison-workflow-close"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>

        <dl className="maison-summary-list">
          <div>
            <dt>Name</dt>
            <dd>{summary.name}</dd>
          </div>
          <div>
            <dt>Occasion</dt>
            <dd>{summary.eventType}</dd>
          </div>
          <div>
            <dt>Preferred Date</dt>
            <dd>
              {summary.date} ({summary.weekday})
            </dd>
          </div>
          <div>
            <dt>Guests</dt>
            <dd>{summary.guests}</dd>
          </div>
          {summary.budget && (
            <div>
              <dt>Approx. Budget</dt>
              <dd>{summary.budget}</dd>
            </div>
          )}
          {summary.specialRequests && (
            <div>
              <dt>Notes</dt>
              <dd>{summary.specialRequests}</dd>
            </div>
          )}
        </dl>

        <p className="maison-workflow-policy">
          Custom event packages, decor, and venue capacity are not pre-listed
          online. Maison&apos;s restaurant team will confirm arrangements and
          availability directly.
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
                  `Prepared ${summary.eventType} inquiry for ${summary.date} (${summary.guests}). Our team will confirm arrangements and availability.`
                )
              }
            >
              Send Event Inquiry on WhatsApp
            </a>
            <button
              type="button"
              className="maison-btn-secondary"
              onClick={() => setSummary(null)}
            >
              Edit
            </button>
          </div>
        ) : (
          <div className="maison-unverified-box">
            <p>
              <strong>Direct inquiry channel needed:</strong>{" "}
              {whatsappConfig.reason}
            </p>
            <p className="maison-contact-fallback">
              {contactState.verifiedContactStatus
                ? `Please contact Maison at ${contactState.listedPhone} or ${contactState.listedEmail}.`
                : `Listed contact details (${contactState.listedPhone} / ${contactState.listedEmail}) require owner verification before automated submission.`}
            </p>
            <div className="maison-workflow-actions">
              <button
                type="button"
                className="maison-btn-secondary"
                onClick={() => setSummary(null)}
              >
                Edit
              </button>
              <button
                type="button"
                className="maison-btn-secondary"
                onClick={() =>
                  onComplete?.(
                    `Reviewed ${summary.eventType} inquiry for ${summary.date} (${summary.guests}). Please reach out through a verified restaurant contact channel so Maison's team can confirm arrangements and availability.`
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
      onSubmit={handleSubmit}
      noValidate
      aria-label="Private event inquiry form"
    >
      <div className="maison-workflow-header">
        <h4>Celebration &amp; Event Inquiry</h4>
        <button
          type="button"
          className="maison-workflow-close"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>

      <div className="maison-field">
        <label htmlFor="chat-evt-name">Your Name *</label>
        <input
          id="chat-evt-name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          placeholder="Full name"
          required
        />
        {errors.name && <span className="maison-field-err">{errors.name}</span>}
      </div>

      <div className="maison-field">
        <label htmlFor="chat-evt-type">Event Type *</label>
        <select
          id="chat-evt-type"
          name="eventType"
          value={formData.eventType}
          onChange={handleChange}
        >
          {EVENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="maison-field-row">
        <div className="maison-field">
          <label htmlFor="chat-evt-date">Preferred Date *</label>
          <input
            id="chat-evt-date"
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
          <label htmlFor="chat-evt-guests">Guests *</label>
          <input
            id="chat-evt-guests"
            name="guests"
            type="number"
            min="1"
            max="200"
            value={formData.guests}
            onChange={handleChange}
            required
          />
          {errors.guests && (
            <span className="maison-field-err">{errors.guests}</span>
          )}
        </div>
      </div>

      <div className="maison-field">
        <label htmlFor="chat-evt-budget">Approximate Budget (optional)</label>
        <input
          id="chat-evt-budget"
          name="budget"
          type="text"
          value={formData.budget}
          onChange={handleChange}
          placeholder="e.g. ₹25,000 total or ₹2,500/guest"
          maxLength={80}
        />
      </div>

      <div className="maison-field">
        <label htmlFor="chat-evt-notes">Special Requirements (optional)</label>
        <input
          id="chat-evt-notes"
          name="specialRequests"
          type="text"
          value={formData.specialRequests}
          onChange={handleChange}
          placeholder="Dietary preferences, timing, seating..."
          maxLength={200}
        />
      </div>

      <div className="maison-workflow-actions">
        <button type="submit" className="maison-btn-primary">
          Review Event Inquiry
        </button>
      </div>
    </form>
  );
}

export default EventInquiry;
