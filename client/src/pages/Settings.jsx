import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaBell, FaCheck, FaCog, FaLock, FaPalette, FaShieldAlt } from "react-icons/fa";

const SETTINGS_KEY = "gchatnews.settings";
const defaults = { theme: "light", language: "en", notifications: true, emailUpdates: false, browserNotifications: false, readingHistory: true, personalizedNews: true, shareActivity: false, accent: "#1557c0" };
const readSettings = () => {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") }; } catch { return defaults; }
};

function Settings() {
  const [settings, setSettings] = useState(readSettings);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => { document.documentElement.dataset.theme = settings.theme === "system" ? (media.matches ? "dark" : "light") : settings.theme; };
    applyTheme();
    if (settings.theme === "system") media.addEventListener("change", applyTheme);
    document.documentElement.style.setProperty("--app-blue", settings.accent || defaults.accent);
    window.dispatchEvent(new Event("theme-updated"));
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* Keep the current session usable. */ }
    return () => media.removeEventListener("change", applyTheme);
  }, [settings]);

  const update = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
    toast.success("Setting updated.");
  };

  return (
    <div className="page-wrap">
      <header className="settings-banner"><span className="settings-banner-icon"><FaCog /></span><div><p className="eyebrow">PERSONALIZE YOUR EXPERIENCE</p><h1>Settings</h1><p>Customize the way you use GchatNews.</p></div><div className="settings-banner-art" aria-hidden="true"><span>N</span><FaCog /></div></header>
      <div className="settings-layout">
        <div>
          <section className="setting-section">
            <h2><FaPalette /> Appearance</h2>
            <p>Choose a theme that feels comfortable for reading.</p>
            <div className="setting-row">
              <div><strong>Color theme</strong><small>Applies to the whole GchatNews dashboard.</small></div>
              <div className="segmented-control" role="group" aria-label="Color theme">
                {["light", "dark", "system"].map((theme) => <button key={theme} type="button" className={settings.theme === theme ? "active" : ""} aria-pressed={settings.theme === theme} onClick={() => update("theme", theme)}>{theme === "system" ? "System" : theme === "light" ? "Light" : "Dark"}</button>)}
              </div>
            </div>
            <div className="setting-row accent-setting"><div><strong>Accent color</strong><small>Choose your dashboard highlight.</small></div><div className="accent-options" role="group" aria-label="Accent color">{["#1557c0", "#7c3aed", "#4f46e5", "#0caf50", "#f97316", "#e92e45"].map((color) => <button key={color} type="button" style={{ "--swatch": color }} className={settings.accent === color ? "selected" : ""} onClick={() => update("accent", color)} aria-label={`Use ${color} accent`} aria-pressed={settings.accent === color}>{settings.accent === color && <FaCheck />}</button>)}</div></div>
            <label className="setting-row"><span><strong>Language</strong><small>Preferred language for browsing news.</small></span><select className="settings-select" value={settings.language} onChange={(event) => update("language", event.target.value)}><option value="en">English</option><option value="hi">Hindi</option><option value="fr">French</option><option value="de">German</option></select></label>
          </section>

          <section className="setting-section">
            <h2><FaBell /> Notifications</h2>
            <p>Choose which updates you want to receive.</p>
            <div className="setting-row"><span><strong>In-app notifications</strong><small>News and digest reminders in the dashboard.</small></span><label className="switch"><input type="checkbox" checked={settings.notifications} onChange={(event) => update("notifications", event.target.checked)} /><span /></label></div>
            <div className="setting-row"><span><strong>Email updates</strong><small>Occasional product news and account updates.</small></span><label className="switch"><input type="checkbox" checked={settings.emailUpdates} onChange={(event) => update("emailUpdates", event.target.checked)} /><span /></label></div>
            <div className="setting-row"><span><strong>Browser notifications</strong><small>Show news alerts in this browser.</small></span><label className="switch"><input type="checkbox" checked={settings.browserNotifications} onChange={(event) => update("browserNotifications", event.target.checked)} /><span /></label></div>
          </section>

          <section className="setting-section">
            <h2><FaShieldAlt /> Privacy & data</h2>
            <p>Learn how your reading preferences and bookmarks are stored.</p>
            <details className="privacy-details"><summary><FaLock /> Data & privacy <span>+</span></summary><div><p>Bookmarks and profile preferences are saved in this browser. WhatsApp Digest preferences are sent to the GchatNews server when you save them.</p><p>Your WhatsApp number is used for digest preferences. Actual message delivery will be enabled after a messaging provider is connected.</p></div></details>
            <div className="setting-row"><span><strong>Reading history</strong><small>Keep a list of stories you have opened.</small></span><label className="switch"><input type="checkbox" checked={settings.readingHistory} onChange={(event) => update("readingHistory", event.target.checked)} /><span /></label></div>
            <div className="setting-row"><span><strong>Personalized recommendations</strong><small>Use your topics to tailor story suggestions.</small></span><label className="switch"><input type="checkbox" checked={settings.personalizedNews} onChange={(event) => update("personalizedNews", event.target.checked)} /><span /></label></div>
            <div className="setting-row"><span><strong>Share reading activity</strong><small>Allow your activity to be shared.</small></span><label className="switch"><input type="checkbox" checked={settings.shareActivity} onChange={(event) => update("shareActivity", event.target.checked)} /><span /></label></div>
          </section>
        </div>

        <aside className="settings-aside">
          <div className="settings-art"><FaPalette /></div>
          <p className="eyebrow">YOUR SPACE</p>
          <h2>Set up a calmer reading routine.</h2>
          <p>Personalize your feed, save stories for later, and choose the way GchatNews fits your day.</p>
          <div className="settings-highlights"><span><FaCheck /> Personal reading experience</span><span><FaCheck /> Your chosen notifications</span><span><FaCheck /> Private by default</span></div><Link to="/whatsapp-digest" className="section-link">Manage WhatsApp Digest <span>→</span></Link>
        </aside>
      </div>
    </div>
  );
}

export default Settings;
