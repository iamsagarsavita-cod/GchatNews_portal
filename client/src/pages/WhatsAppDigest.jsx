import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaBolt, FaCalendarAlt, FaChartBar, FaCheck, FaChevronRight,
  FaClock, FaCog, FaFilm, FaFutbol, FaGlobeAmericas, FaHeartbeat,
  FaLaptop, FaMobileAlt, FaShieldAlt, FaStar, FaWhatsapp, FaFlask,
} from "react-icons/fa";
import { MdBusinessCenter } from "react-icons/md";
import "./WhatsAppDigest.css";

const STORAGE_KEY = "gchatnews.digest.preferences";
const topics = [
  { id: "business", label: "Business", Icon: FaChartBar },
  { id: "technology", label: "Technology", Icon: FaLaptop },
  { id: "sports", label: "Sports", Icon: FaFutbol },
  { id: "world", label: "World", Icon: FaGlobeAmericas },
  { id: "nation", label: "National", Icon: MdBusinessCenter },
  { id: "health", label: "Health", Icon: FaHeartbeat },
  { id: "science", label: "Science", Icon: FaFlask },
  { id: "entertainment", label: "Entertainment", Icon: FaFilm },
];
const benefits = [
  { title: "Personalized Content", detail: "News on topics you love", Icon: FaBolt, tone: "amber" },
  { title: "Daily Updates", detail: "At your preferred time", Icon: FaClock, tone: "blue" },
  { title: "Read on the Go", detail: "Directly on WhatsApp", Icon: FaMobileAlt, tone: "mint" },
  { title: "Trusted News", detail: "From reliable sources", Icon: FaShieldAlt, tone: "green" },
];
const faqItems = [
  { question: "Is this service free?", answer: "GchatNews digest preferences are free to set up. Data or WhatsApp charges from your carrier may still apply." },
  { question: "Can I change my preferences later?", answer: "Yes. Return to this page any time to update your topics, delivery time, or frequency." },
  { question: "How many news will I receive daily?", answer: "Your digest is designed to be a concise selection of the latest stories from your chosen topics." },
  { question: "Is my phone number safe?", answer: "Your number is saved securely in the GchatNews database and used for digest preferences." },
];
const defaultPreferences = { topics: [], countryCode: "+91", phone: "", time: "08:00", frequency: "daily", enabled: true };

function readSavedPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved) return defaultPreferences;
    const oldPhone = typeof saved.phone === "string" ? saved.phone : "";
    const countryCode = saved.countryCode || (oldPhone.startsWith("+91") ? "+91" : "+91");
    const phone = saved.countryCode ? oldPhone : oldPhone.replace(/^\+91\s*/, "");
    return { ...defaultPreferences, ...saved, countryCode, phone, frequency: saved.frequency || "daily" };
  } catch {
    return defaultPreferences;
  }
}

function WhatsAppDigest() {
  const [preferences, setPreferences] = useState(readSavedPreferences);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState("");

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY)) setSavedAt("Your preferences are saved.");
    } catch { /* Keep the form usable if browser storage is blocked. */ }
  }, []);

  const updatePreference = (key, value) => setPreferences((current) => ({ ...current, [key]: value }));
  const toggleTopic = (id) => updatePreference("topics", preferences.topics.includes(id)
    ? preferences.topics.filter((topic) => topic !== id)
    : [...preferences.topics, id]);

  const savePreferences = async (event) => {
    event.preventDefault();
    if (!preferences.topics.length) return toast.error("Choose at least one news topic.");
    const digits = preferences.phone.replace(/\D/g, "");
    const internationalPhone = `${preferences.countryCode}${digits}`;
    const internationalDigits = internationalPhone.replace(/\D/g, "");
    if (internationalDigits.length < 10 || internationalDigits.length > 15) return toast.error("Enter a valid WhatsApp number.");

    const payload = { ...preferences, phone: internationalPhone };
    setSaving(true);
    try {
      const response = await fetch("/api/digest/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not save preferences.");
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
      setSavedAt("Preferences saved to your GchatNews database.");
      toast.success("Your digest preferences are saved.");
    } catch (error) {
      toast.error(error.message || "Database connection failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="digest-layout">
      <div className="digest-content">
        <section className="digest-hero" aria-labelledby="digest-title">
          <div className="digest-hero-mark"><FaWhatsapp aria-hidden="true" /></div>
          <div className="digest-hero-copy">
            <p className="digest-eyebrow">YOUR DAILY BRIEFING, DELIVERED</p>
            <h1 id="digest-title"><span>WhatsApp</span> News Digest</h1>
            <p className="digest-hero-subtitle">Get personalized news updates on <strong>WhatsApp</strong>, tailored to your interests.</p>
            <div className="digest-hero-steps"><span><i><FaCheck /></i> Choose topics</span><span><i><FaCheck /></i> Set time</span><span><i><FaCheck /></i> Receive daily updates</span></div>
          </div>
          <div className="digest-hero-slogan">Your News.<br /><em>On WhatsApp!</em><span /></div>
          <div className="digest-phone-mock" aria-label="Example WhatsApp daily digest notification">
            <div className="digest-phone-screen">
              <div className="digest-phone-status"><span>9:41</span><span>●●● ▰</span></div><div className="digest-phone-notch" />
              <div className="digest-phone-app"><span className="digest-phone-logo">N</span><span><b>GchatNews</b><small>Today, {preferences.time}</small></span><i>✓</i></div>
              <div className="digest-phone-message"><b>📰 Your Daily News Digest is here!</b><p>{preferences.topics.length ? preferences.topics.map((topic) => topics.find((item) => item.id === topic)?.label).join(" · ") : "Stories picked around your interests."}</p><small>{preferences.time}</small></div>
              <div className="digest-phone-reply">Stay informed with GchatNews</div>
            </div>
          </div>
          <div className="digest-hero-spark" aria-hidden="true">✳</div>
        </section>

        <div className="digest-columns">
          <section className="digest-card" aria-labelledby="customize-title">
            <div className="digest-card-decoration" aria-hidden="true" />
            <div className="digest-card-heading"><div className="digest-heading-icon"><FaCog aria-hidden="true" /></div><div><h2 id="customize-title">Customize Your News Digest</h2><p>Select your preferences and get the latest news on WhatsApp.</p></div></div>
            <form className="digest-form" onSubmit={savePreferences}>
              <section className="digest-form-section">
                <div className="digest-section-heading"><span className="digest-step-number">1</span><h3>Choose Topics</h3><span className="digest-section-hint">Select at least one topic</span></div>
                <div className="digest-topic-grid">{topics.map(({ id, label, Icon }) => { const selected = preferences.topics.includes(id); return <button key={id} className={`digest-topic ${selected ? "selected" : ""}`} type="button" aria-pressed={selected} onClick={() => toggleTopic(id)}><Icon aria-hidden="true" /><span>{label}</span><span className="digest-topic-check" aria-hidden="true">{selected ? <FaCheck /> : null}</span></button>; })}</div>
              </section>

              <section className="digest-form-section">
                <div className="digest-section-heading"><span className="digest-step-number">2</span><h3>Enter WhatsApp Number</h3></div>
                <label className="digest-field digest-phone-field"><FaWhatsapp aria-hidden="true" /><span className="sr-only">Country calling code</span><select aria-label="Country calling code" value={preferences.countryCode} onChange={(event) => updatePreference("countryCode", event.target.value)}><option value="+91">+91</option><option value="+1">+1</option><option value="+44">+44</option><option value="+61">+61</option></select><span className="sr-only">WhatsApp phone number</span><input type="tel" autoComplete="tel-national" placeholder="Enter your WhatsApp number..." value={preferences.phone} onChange={(event) => updatePreference("phone", event.target.value)} /></label>
                <p className="digest-privacy-note"><FaShieldAlt aria-hidden="true" /> Your number will be kept secure and used only for news updates.</p>
              </section>

              <section className="digest-form-section">
                <div className="digest-section-heading"><span className="digest-step-number">3</span><h3>Select Delivery Time</h3></div>
                <label className="digest-field digest-time-field"><FaClock aria-hidden="true" /><span className="sr-only">Daily delivery time</span><select value={preferences.time} onChange={(event) => updatePreference("time", event.target.value)}><option value="06:00">6:00 AM (Early Morning)</option><option value="08:00">8:00 AM (Morning)</option><option value="12:00">12:00 PM (Midday)</option><option value="18:00">6:00 PM (Evening)</option><option value="21:00">9:00 PM (Night)</option></select></label>
              </section>

              <section className="digest-form-section">
                <div className="digest-section-heading"><span className="digest-step-number">4</span><h3>Choose Delivery Frequency</h3></div>
                <div className="digest-frequency" role="group" aria-label="Delivery frequency">{[["daily", "Daily"], ["weekly", "Weekly"]].map(([value, label]) => <button type="button" key={value} className={preferences.frequency === value ? "selected" : ""} aria-pressed={preferences.frequency === value} onClick={() => updatePreference("frequency", value)}><FaCalendarAlt /><span>{label}</span><i>{preferences.frequency === value && <FaCheck />}</i></button>)}</div>
              </section>

              <section className="digest-form-section digest-enable-section">
                <div className="digest-section-heading"><span className="digest-step-number">5</span><h3>Enable Daily Digest</h3></div>
                <label className="digest-toggle-row"><input type="checkbox" checked={preferences.enabled} onChange={(event) => updatePreference("enabled", event.target.checked)} /><span className="digest-toggle" aria-hidden="true"><span /></span><span>Get {preferences.frequency === "daily" ? "daily" : "weekly"} news updates on WhatsApp</span></label>
              </section>

              <div className="digest-submit-row"><button className="digest-save-button" type="submit" disabled={saving}><FaWhatsapp aria-hidden="true" /> {saving ? "Saving…" : "Save Preferences"} <span aria-hidden="true">→</span></button>{savedAt && <p className="digest-saved-note" role="status">{savedAt}</p>}</div>
            </form>
          </section>

          <aside className="digest-info-column">
            <section className="digest-info-card digest-benefits-card"><h2><FaStar /> Why Choose WhatsApp Digest?</h2><div className="digest-benefit-grid">{benefits.map(({ title, detail, Icon, tone }) => <article className="digest-benefit" key={title}><span className={`digest-benefit-icon ${tone}`}><Icon /></span><h3>{title}</h3><p>{detail}</p></article>)}</div></section>
            <section className="digest-info-card digest-how-card"><h2><span className="digest-how-icon">?</span>How It Works?</h2><div className="digest-how-steps">{[["1", "Select Your Interests", "Choose topics like Business, Sports, Tech & more"], ["2", "Set Your Preferences", "Pick delivery time and frequency"], ["3", "Get News", "Stay informed every day!"]].map(([number, title, detail]) => <article className="digest-how-step" key={number}><span>{number}</span><h3>{title}</h3><p>{detail}</p></article>)}</div></section>
            <section className="digest-info-card digest-faq-card"><div className="digest-faq-heading"><h2><span>●</span>Frequently Asked Questions</h2><a href="#digest-faq">View All <FaChevronRight /></a></div><div id="digest-faq" className="digest-faq-list">{faqItems.map(({ question, answer }) => <details key={question}><summary>{question}<FaChevronRight /></summary><p>{answer}</p></details>)}</div></section>
          </aside>
        </div>
        <p className="digest-local-note">Your preferences are stored in the GchatNews database. WhatsApp delivery will begin after a messaging service is connected.</p>
      </div>
    </div>
  );
}

export default WhatsAppDigest;
