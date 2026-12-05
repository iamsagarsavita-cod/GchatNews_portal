import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaBars,
  FaBell,
  FaBookmark,
  FaBullhorn,
  FaChevronRight,
  FaCog,
  FaEnvelope,
  FaHome,
  FaInfoCircle,
  FaLayerGroup,
  FaMoon,
  FaSearch,
  FaSun,
  FaTimes,
  FaUserCircle,
  FaWhatsapp,
} from "react-icons/fa";

const navigation = [
  { to: "/", label: "Home", Icon: FaHome, end: true },
  { to: "/whatsapp-digest", label: "WhatsApp Digest", Icon: FaWhatsapp, badge: "New" },
  { to: "/categories", label: "Categories", Icon: FaLayerGroup },
  { to: "/bookmarks", label: "Bookmarks", Icon: FaBookmark },
  { to: "/profile", label: "Profile", Icon: FaUserCircle },
  { to: "/settings", label: "Settings", Icon: FaCog },
  { to: "/about", label: "About", Icon: FaInfoCircle },
  { to: "/notifications", label: "Notifications", Icon: FaBell },
  { to: "/contact", label: "Contact", Icon: FaEnvelope },
];

function AppShell() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return JSON.parse(localStorage.getItem("gchatnews.settings") || "{}").theme || "light"; } catch { return "light"; }
  });

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => { document.documentElement.dataset.theme = theme === "system" ? (media.matches ? "dark" : "light") : theme; };
    applyTheme();
    if (theme === "system") media.addEventListener("change", applyTheme);
    const syncTheme = () => {
      try { setTheme(JSON.parse(localStorage.getItem("gchatnews.settings") || "{}").theme || "light"); } catch { setTheme("light"); }
    };
    window.addEventListener("theme-updated", syncTheme);
    return () => { media.removeEventListener("change", applyTheme); window.removeEventListener("theme-updated", syncTheme); };
  }, [theme]);
  const toggleTheme = () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      const settings = JSON.parse(localStorage.getItem("gchatnews.settings") || "{}");
      localStorage.setItem("gchatnews.settings", JSON.stringify({ ...settings, theme: nextTheme }));
    } catch { /* The theme still applies for this session. */ }
  };

  const searchNews = (event) => {
    event.preventDefault();
    const search = query.trim();
    if (!search) {
      toast.info("Type a topic or headline to search.");
      return;
    }
    navigate("/", { state: { search } });
    setMenuOpen(false);
  };

  return (
    <div className="app-frame">
      <header className="app-topbar">
        <button
          type="button"
          className="mobile-menu-button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
        <Link className="app-brand" to="/" aria-label="GchatNews home">
          <span className="app-brand-mark">N</span>
          <span>Gchat<span>News</span></span>
        </Link>

        <form className="app-search" role="search" onSubmit={searchNews}>
          <FaSearch aria-hidden="true" />
          <label className="sr-only" htmlFor="global-news-search">Search news and topics</label>
          <input
            id="global-news-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search news, topics... (e.g. Technology, India)"
          />
        </form>

        <div className="app-top-actions">
          <button type="button" className="top-icon-button theme-toggle" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
            {theme === "dark" ? <FaSun /> : <FaMoon />}
          </button>
          <div className="notification-wrap">
            <button
              type="button"
              className={"top-icon-button" + (notificationsOpen ? " is-active" : "")}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              onClick={() => setNotificationsOpen((open) => !open)}
            >
              <FaBell className="notification-bell" aria-hidden="true" />
              <span className="notification-count">3</span>
            </button>
            {notificationsOpen && (
              <div className="notification-popover">
                <div className="popover-heading">
                  <strong>Notifications</strong>
                  <span>2 new</span>
                </div>
                <Link to="/whatsapp-digest" onClick={() => setNotificationsOpen(false)}>
                  <span className="notice-dot notice-green"><FaWhatsapp /></span>
                  <span><strong>Your daily briefing</strong><small>Set a time for your WhatsApp digest</small></span>
                  <FaChevronRight className="notice-arrow" />
                </Link>
                <Link to="/categories" onClick={() => setNotificationsOpen(false)}>
                  <span className="notice-dot"><FaLayerGroup /></span>
                  <span><strong>Explore new topics</strong><small>Find stories across your interests</small></span>
                  <FaChevronRight className="notice-arrow" />
                </Link>
              </div>
            )}
          </div>
          <NavLink className="top-profile" to="/profile" aria-label="Open profile">
            <span>S</span>
          </NavLink>
        </div>
      </header>

      <div className="app-body">
        {menuOpen && <button type="button" className="sidebar-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
        <aside className={"app-sidebar" + (menuOpen ? " sidebar-open" : "")}>
          <nav className="sidebar-nav" aria-label="Main navigation">
            {navigation.map(({ to, label, Icon, badge, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => ["sidebar-link", isActive ? "is-active" : "", label === "WhatsApp Digest" ? "whatsapp-link" : ""].filter(Boolean).join(" ")}
              >
                <Icon aria-hidden="true" />
                <span>{label}</span>
                {badge && <span className="sidebar-badge">{badge}</span>}
              </NavLink>
            ))}
          </nav>
          <section className="sidebar-promo">
            <span className="promo-megaphone"><FaBullhorn aria-hidden="true" /></span>
            <h2>Stay Updated<br />Every Day!</h2>
            <p>Get the latest news on your favorite topics.</p>
            <Link to="/categories" onClick={() => setMenuOpen(false)}>
              Explore More <FaChevronRight aria-hidden="true" />
            </Link>
            <span className="promo-orbit promo-orbit-one" />
            <span className="promo-orbit promo-orbit-two" />
          </section>
          <div className="sidebar-bottom-note">
            <span className="online-dot" />
            <span>News for your day</span>
          </div>
        </aside>

        <main className="app-main">
          <Outlet />
          <footer className="app-footer">
            <span>© {new Date().getFullYear()} GchatNews</span>
            <span>Current stories, clearer context.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default AppShell;
