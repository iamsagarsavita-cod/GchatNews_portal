import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaAward, FaBookmark, FaCalendarAlt, FaCheckCircle, FaEdit, FaEnvelope, FaFire, FaGlobe, FaMapMarkerAlt, FaNewspaper, FaRegClock, FaStar, FaWhatsapp } from "react-icons/fa";
import { getBookmarks, getReadingHistory } from "../utils/bookmarks";

const PROFILE_KEY = "gchatnews.profile";
const readProfile = () => {
  try {
    return { name: "Sagar Savita", email: "", ...JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}") };
  } catch {
    return { name: "Sagar Savita", email: "" };
  }
};
const readDigest = () => {
  try { return JSON.parse(localStorage.getItem("gchatnews.digest.preferences") || "null"); } catch { return null; }
};

function Profile() {
  const [profile, setProfile] = useState(readProfile);
  const [digest, setDigest] = useState(readDigest);
  const [bookmarks, setBookmarks] = useState(getBookmarks());
  const [history, setHistory] = useState(getReadingHistory());
  const [tab, setTab] = useState("overview");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);

  useEffect(() => {
    const refresh = () => {
      setDigest(readDigest());
      setBookmarks(getBookmarks());
      setHistory(getReadingHistory());
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("bookmarks-updated", refresh);
    window.addEventListener("reading-history-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("bookmarks-updated", refresh);
      window.removeEventListener("reading-history-updated", refresh);
    };
  }, []);

  const saveProfile = (event) => {
    event.preventDefault();
    const next = { name: draft.name.trim() || "GchatNews reader", email: draft.email.trim() };
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      setProfile(next);
      setEditing(false);
      toast.success("Profile updated.");
    } catch {
      toast.error("Profile could not be saved in this browser.");
    }
  };
  const activeTopics = useMemo(() => digest?.topics || [], [digest]);
  const displayName = profile.name || "GchatNews reader";
  const weeklyActivity = useMemo(() => {
    const today = new Date();
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const key = date.toDateString();
      const count = history.filter((item) => item.readAt && new Date(item.readAt).toDateString() === key).length;
      return { label: date.toLocaleDateString("en", { weekday: "short" }), count };
    });
    const max = Math.max(1, ...days.map((day) => day.count));
    return days.map((day, index) => ({ ...day, x: index * (640 / 6), y: 150 - (day.count / max) * 100 }));
  }, [history]);
  const activityPath = weeklyActivity.map(({ x, y }, index) => `${index ? "L" : "M"}${x} ${y}`).join(" ");
  const activityArea = `${activityPath} L640 180 L0 180 Z`;

  return (
    <div className="page-wrap profile-page">
      <header className="profile-banner">
        <div className="profile-banner-avatar">{displayName.slice(0, 1).toUpperCase()}<button type="button" aria-label="Edit profile photo" onClick={() => { setDraft(profile); setEditing(true); }}><FaEdit /></button></div>
        <div className="profile-banner-copy"><p className="eyebrow">YOUR READER PROFILE</p><h1>{displayName} <FaCheckCircle /></h1><p>News reader <span>•</span> GchatNews community member</p><div className="profile-banner-meta"><span><FaMapMarkerAlt /> Add your location in profile</span><span><FaCalendarAlt /> Reading on GchatNews</span></div></div>
        <div className="profile-banner-art" aria-hidden="true"><FaGlobe /></div>
        <span className="profile-banner-slogan">Read. Learn. Grow.</span>
      </header>
      <section className="profile-card">
        <div className="profile-hero">
          <div className="profile-avatar-large">{displayName.slice(0, 1).toUpperCase()}</div>
          <div className="profile-hero-copy"><h2>{displayName}</h2><p>{profile.email || "Add an email address to complete your profile"}</p></div>
          <button type="button" className="button-secondary profile-edit-button" onClick={() => { setDraft(profile); setEditing((open) => !open); }}><FaEdit /> {editing ? "Cancel" : "Edit profile"}</button>
        </div>
        <nav className="profile-tabs" aria-label="Profile sections">
          {[["overview", "Overview"], ["preferences", "Preferences"], ["activity", "Activity"]].map(([key, label]) => (
            <button key={key} type="button" className={"profile-tab" + (tab === key ? " active" : "")} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>
          ))}
        </nav>

        {editing && (
          <form className="profile-edit-form form-grid two-up" onSubmit={saveProfile}>
            <label className="form-field">Full name<input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} autoComplete="name" /></label>
            <label className="form-field">Email address<input type="email" value={draft.email} onChange={(event) => setDraft((current) => ({ ...current, email: event.target.value }))} autoComplete="email" placeholder="you@example.com" /></label>
            <div className="form-actions"><button type="submit" className="button-primary">Save profile</button></div>
          </form>
        )}

        {tab === "overview" && (
          <>
            <div className="profile-stat-grid profile-stat-grid-four">
              <div className="profile-stat stat-blue"><FaNewspaper /><strong>{history.length}</strong><span>Articles read</span></div>
              <div className="profile-stat stat-violet"><FaBookmark /><strong>{bookmarks.length}</strong><span>Bookmarks</span></div>
              <div className="profile-stat stat-green"><FaRegClock /><strong>{history.length ? `${Math.max(1, Math.round(history.length * 3))}m` : "0m"}</strong><span>Reading time</span></div>
              <div className="profile-stat stat-orange"><FaFire /><strong>{history.length ? "Active" : "Start"}</strong><span>Reader streak</span></div>
            </div>
            <div className="profile-main-grid">
            <section className="profile-activity-chart"><div className="panel-title-row"><h2><FaNewspaper /> My reading activity</h2><button type="button" onClick={() => setTab("activity")}>View details →</button></div><div className="activity-chart"><div className="chart-scale"><span>{Math.max(1, ...weeklyActivity.map((day) => day.count))}</span><span>75%</span><span>50%</span><span>25%</span><span>0</span></div><svg viewBox="0 0 640 180" role="img" aria-label={`${history.length} articles read during this week`}><defs><linearGradient id="profileChartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2675eb" stopOpacity=".22"/><stop offset="1" stopColor="#2675eb" stopOpacity=".02"/></linearGradient></defs><path className="chart-area" d={activityArea}/><path className="chart-line" d={activityPath}/><g className="chart-points">{weeklyActivity.map(({ x, y, label }) => <circle key={label} cx={x} cy={y} r="5" />)}</g></svg><div className="chart-days">{weeklyActivity.map(({ label, count }) => <span key={label} title={`${count} stories read`}>{label}</span>)}</div></div></section>
            <section className="profile-personal-info"><div className="panel-title-row"><h2>Personal information</h2><button type="button" className="button-secondary" onClick={() => { setDraft(profile); setEditing((open) => !open); }}><FaEdit /> Edit</button></div><div className="profile-info-row"><FaNewspaper /><span>Name</span><strong>{displayName}</strong></div><div className="profile-info-row"><FaEnvelope /><span>Email</span><strong>{profile.email || "Not added"}</strong></div><div className="profile-info-row"><FaMapMarkerAlt /><span>Location</span><strong>Not added</strong></div><div className="profile-info-row"><FaCalendarAlt /><span>Member since</span><strong>GchatNews reader</strong></div></section>
            </div>
            <div className="profile-lower-grid"><section className="profile-preferences-panel"><div className="panel-title-row"><h2>My preferences</h2><Link to="/whatsapp-digest">Edit preferences</Link></div><p>Your selected news topics</p><div className="interest-list">{activeTopics.length ? activeTopics.map((topic) => <span key={topic} className="interest-chip">{topic}</span>) : <span className="muted-copy">Choose your interests in WhatsApp Digest.</span>}</div></section><section className="profile-badges-panel"><h2><FaAward /> Reader milestones</h2><div className="profile-badges"><div><span className="badge-medal medal-gold"><FaStar /></span><strong>{history.length ? "Getting started" : "First read"}</strong><small>{history.length} articles read</small></div><div><span className="badge-medal medal-blue"><FaBookmark /></span><strong>Curious reader</strong><small>{bookmarks.length} saved stories</small></div><div><span className="badge-medal medal-green"><FaWhatsapp /></span><strong>Daily briefing</strong><small>{digest?.enabled ? "Enabled" : "Set up digest"}</small></div></div></section></div>
          </>
        )}

        {tab === "preferences" && (
          <div className="profile-columns">
            <article className="feature-panel"><div className="panel-title-row"><h2>News interests</h2><Link to="/whatsapp-digest">Edit <FaEdit /></Link></div><p>Topics chosen for your personal briefing.</p><div className="interest-list">{activeTopics.length ? activeTopics.map((topic) => <span key={topic} className="interest-chip">{topic}</span>) : <span className="muted-copy">No topics selected yet</span>}</div></article>
            <article className="feature-panel"><div className="panel-title-row"><h2>WhatsApp digest</h2><FaWhatsapp className="green-icon" /></div><p>{digest?.enabled ? "Daily updates are enabled." : "Set your topics and delivery time to create a daily briefing."}</p><div className="profile-field" style={{ marginTop: 12 }}><span>Delivery time</span><strong>{digest?.time || "Choose a time"}</strong></div><Link className="button-primary" to="/whatsapp-digest" style={{ marginTop: 12 }}>Manage digest</Link></article>
          </div>
        )}

        {tab === "activity" && (
          <section className="activity-panel"><h2>Recently read</h2>{history.length ? history.slice(0, 8).map((article) => <div className="activity-row" key={article.url || article.title}><span className="activity-mark"><FaNewspaper /></span><span><strong>{article.title || "Read story"}</strong><small>{article.source?.name || "News source"}</small></span></div>) : <p className="muted-copy">Stories you read will appear here.</p>}<Link to="/bookmarks" className="section-link">Open bookmarks</Link></section>
        )}
      </section>
    </div>
  );
}

export default Profile;
