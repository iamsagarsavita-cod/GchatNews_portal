import { Link } from "react-router-dom";
import { FaCheck, FaChevronRight, FaLayerGroup, FaWhatsapp } from "react-icons/fa";

function Notifications() {
  let digestSaved = false;
  try { digestSaved = Boolean(localStorage.getItem("gchatnews.digest.preferences")); } catch { /* Keep notification suggestions available. */ }
  const items = [
    { id: "digest", title: digestSaved ? "Your WhatsApp Digest is ready" : "Set up your daily news digest", detail: digestSaved ? "Review your topics and delivery time." : "Choose your topics and preferred delivery time.", Icon: FaWhatsapp, to: "/whatsapp-digest", tone: "green", time: "Today" },
    { id: "categories", title: "Explore a new topic", detail: "Browse Business, Technology, Sports, and more.", Icon: FaLayerGroup, to: "/categories", tone: "blue", time: "Today" },
  ];

  return (
    <div className="page-wrap notifications-page">
      <header className="page-heading"><div><p className="eyebrow">YOUR UPDATES</p><h1>Notifications</h1><p>Helpful reminders for your GchatNews reading routine.</p></div><span className="notification-page-count">2 updates</span></header>
      <section className="notifications-list" aria-label="Notifications">
        {items.map(({ id, title, detail, Icon, to, tone, time }) => <article className="notification-page-item" key={id}><span className={`notification-page-icon ${tone}`}><Icon /></span><div className="notification-page-copy"><h2>{title}</h2><p>{detail}</p><small>{time}</small></div><Link to={to} aria-label={`Open ${title}`}><FaChevronRight /></Link></article>)}
        <div className="notifications-read"><FaCheck /> You’re all caught up.</div>
      </section>
    </div>
  );
}

export default Notifications;
