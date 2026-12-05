import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowRight, FaBookOpen, FaBookmark, FaBolt, FaCalendarAlt,
  FaChevronRight, FaClock, FaFire, FaHistory, FaSearch, FaShareAlt, FaTimes, FaTrash,
} from "react-icons/fa";
import { categories } from "../data/categories";
import { getArticleKey, getBookmarks, getReadingHistory, saveBookmarks } from "../utils/bookmarks";

const fallbackImage = "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=700&q=80";
const categoryImage = {
  business: "photo-1486406146926-c627a92ad1ab", technology: "photo-1518770660439-4636190af475",
  sports: "photo-1461896836934-ffe607ba8211", world: "photo-1526778548025-fa2f459cd5c1",
  nation: "photo-1524492412937-b28074a5d7da", health: "photo-1505751172876-fa1923c5c528",
  science: "photo-1532094349884-543bc11b234d", entertainment: "photo-1489599849927-2ee91cede3ba",
};

function storyCategory(article) {
  const explicit = String(article.category || article.topic || "").toLowerCase();
  const text = `${explicit} ${article.title || ""} ${article.description || ""}`.toLowerCase();
  if (/sport|cricket|football|tennis|match|athlete|odi/.test(text)) return "sports";
  if (/technology|tech| ai |artificial intelligence|software|gadget|openai|model/.test(` ${text} `)) return "technology";
  if (/business|market|stock|finance|econom|company|shares|bank/.test(text)) return "business";
  if (/health|medical|hospital|wellness|disease/.test(text)) return "health";
  if (/science|research|space|climate|environment/.test(text)) return "science";
  if (/movie|film|entertainment|actor|music|celebrity/.test(text)) return "entertainment";
  if (/world|global|international|nation|india|country|leader/.test(text)) return "world";
  return "general";
}

function readMinutes(article) {
  const words = `${article.description || ""} ${article.content || ""}`.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function formatDate(value) {
  if (!value || !Number.isFinite(new Date(value).getTime())) return "Date unavailable";
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function Bookmarks() {
  const [bookmarks, setBookmarks] = useState(getBookmarks());
  const [history, setHistory] = useState(getReadingHistory());
  const [activeFilter, setActiveFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const refreshBookmarks = () => setBookmarks(getBookmarks());
    const refreshHistory = () => setHistory(getReadingHistory());
    window.addEventListener("bookmarks-updated", refreshBookmarks);
    window.addEventListener("storage", refreshBookmarks);
    window.addEventListener("reading-history-updated", refreshHistory);
    window.addEventListener("storage", refreshHistory);
    return () => {
      window.removeEventListener("bookmarks-updated", refreshBookmarks);
      window.removeEventListener("storage", refreshBookmarks);
      window.removeEventListener("reading-history-updated", refreshHistory);
      window.removeEventListener("storage", refreshHistory);
    };
  }, []);

  const sorted = useMemo(() => [...bookmarks].sort((first, second) => new Date(second.savedAt || second.publishedAt || 0) - new Date(first.savedAt || first.publishedAt || 0)), [bookmarks]);
  const counts = useMemo(() => sorted.reduce((result, article) => {
    const id = storyCategory(article);
    result[id] = (result[id] || 0) + 1;
    return result;
  }, {}), [sorted]);
  const mostSaved = Object.entries(counts).filter(([id]) => id !== "general").sort((a,b) => b[1] - a[1])[0];
  const thisMonth = sorted.filter((article) => article.savedAt && new Date(article.savedAt).getMonth() === new Date().getMonth() && new Date(article.savedAt).getFullYear() === new Date().getFullYear()).length;
  const averageReadTime = sorted.length ? Math.round(sorted.reduce((total, article) => total + readMinutes(article), 0) / sorted.length) : 0;
  const visibleBookmarks = sorted.filter((article) => {
    const matchesCategory = activeFilter === "all" || storyCategory(article) === activeFilter;
    const searchText = `${article.title || ""} ${article.description || ""} ${article.source?.name || ""}`.toLowerCase();
    return matchesCategory && searchText.includes(query.trim().toLowerCase());
  });

  const openStory = (article) => {
    const id = getArticleKey(article);
    try { sessionStorage.setItem("newshub-current-article", JSON.stringify(article)); } catch { /* Router state is enough. */ }
    navigate("/news/" + encodeURIComponent(id), { state: { news: article } });
  };
  const removeStory = (article) => {
    const key = getArticleKey(article);
    const next = bookmarks.filter((item) => getArticleKey(item) !== key);
    if (!saveBookmarks(next)) return toast.error("Could not update your bookmarks.");
    setBookmarks(next);
    window.dispatchEvent(new Event("bookmarks-updated"));
    toast.success("Story removed from bookmarks.");
  };
  const clearAll = () => {
    if (!window.confirm("Clear all saved stories?")) return;
    if (!saveBookmarks([])) return toast.error("Could not clear your bookmarks.");
    setBookmarks([]);
    window.dispatchEvent(new Event("bookmarks-updated"));
    toast.success("Your reading list is clear.");
  };
  const shareStory = async (article) => {
    try {
      if (navigator.share) await navigator.share({ title: article.title, text: article.description, url: article.url });
      else if (navigator.clipboard?.writeText && article.url) { await navigator.clipboard.writeText(article.url); toast.success("Story link copied."); }
      else toast.info("This story cannot be shared from this browser.");
    } catch (error) { if (error.name !== "AbortError") toast.error("Could not share this story."); }
  };

  return (
    <div className="page-wrap bookmarks-dashboard">
      <div className="bookmarks-main-column">
        <section className="bookmarks-hero"><div className="bookmarks-hero-icon"><FaBookmark /></div><div><p>YOUR PERSONAL LIBRARY</p><h1>My <span>Bookmarks</span></h1><p>Your saved articles, always at your fingertips.</p></div><div className="bookmarks-hero-book"><FaBookOpen /><FaBookmark /></div></section>

        <div className="bookmark-toolbar">
          <div className="bookmark-filter-chips" role="group" aria-label="Filter bookmarks by topic">
            <button type="button" className={activeFilter === "all" ? "active" : ""} onClick={() => setActiveFilter("all")}><FaBookmark /> All Bookmarks ({sorted.length})</button>
            {categories.filter(({ id }) => id !== "general" && counts[id]).map(({ id, label, Icon }) => <button type="button" key={id} className={activeFilter === id ? "active" : ""} aria-pressed={activeFilter === id} onClick={() => setActiveFilter(id)}><Icon /> {label} ({counts[id]})</button>)}
          </div>
          <label className="bookmark-search"><FaSearch /><span className="sr-only">Search bookmarks</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search bookmarks..." />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><FaTimes /></button>}</label>
        </div>

        {visibleBookmarks.length ? <section className="bookmark-card-grid" aria-label="Saved articles">{visibleBookmarks.map((article) => {
          const categoryId = storyCategory(article);
          const label = categories.find((item) => item.id === categoryId)?.label || "Top Headlines";
          return <article className="bookmark-story-card" key={getArticleKey(article)}>
            <button type="button" className="bookmark-card-image" onClick={() => openStory(article)} aria-label={`Read ${article.title || "saved story"}`}><img src={article.image || fallbackImage} alt="" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackImage; }} /><span className={`bookmark-topic-badge tone-${categories.find((item) => item.id === categoryId)?.tone || "blue"}`}>{label}</span></button>
            <button type="button" className="bookmark-card-ribbon" aria-label="Remove bookmark" onClick={() => removeStory(article)}><FaBookmark /></button>
            <div className="bookmark-story-copy"><h2><button type="button" onClick={() => openStory(article)}>{article.title || "Untitled story"}</button></h2><p>{article.description || "Open this saved story to continue reading from its publisher."}</p><div className="bookmark-story-meta"><span><FaClock /> {formatDate(article.savedAt || article.publishedAt)} · {readMinutes(article)} min read</span><button type="button" onClick={() => shareStory(article)}><FaShareAlt /> Share</button></div></div>
          </article>;
        })}</section> : <section className="empty-state bookmark-empty-state"><div><div className="bookmark-empty-art"><FaBookmark /></div><h2>{sorted.length ? "No matching bookmarks" : "No bookmarks yet"}</h2><p>{sorted.length ? "Try another topic or search term." : "Save a story from Home to build your personal reading list."}</p>{sorted.length ? <button type="button" className="button-secondary" onClick={() => { setQuery(""); setActiveFilter("all"); }}>Clear filters</button> : <Link className="button-primary" to="/">Browse the latest news <FaChevronRight /></Link>}</div></section>}
      </div>

      <aside className="bookmarks-sidebar">
        <section className="bookmark-stats-panel"><h2><span className="bookmark-star">★</span>Bookmark Stats</h2><div className="bookmark-total-stat"><div><strong>{sorted.length}</strong><span>Total Bookmarks</span></div><span className="bookmark-stat-emblem"><FaBookmark /></span></div><div className="bookmark-stat-row"><FaCalendarAlt /><span>This Month<strong>{thisMonth}</strong></span></div><div className="bookmark-stat-row"><FaFire /><span>Most Saved<strong>{mostSaved ? categories.find((item) => item.id === mostSaved[0])?.label || "Top Headlines" : "—"}</strong></span></div><div className="bookmark-stat-row"><FaClock /><span>Avg. Read Time<strong>{sorted.length ? `${averageReadTime} min` : "—"}</strong></span></div></section>
        <section className="bookmark-quick-panel"><h2><FaBolt />Quick Actions</h2><button type="button" onClick={clearAll} disabled={!sorted.length}><FaTrash />Clear All Bookmarks<FaChevronRight /></button><button type="button" onClick={() => setShowHistory((current) => !current)} aria-expanded={showHistory}><FaHistory />{showHistory ? "Hide Reading History" : "View Reading History"}<FaChevronRight /></button>{showHistory && <div className="bookmark-reading-history">{history.length ? history.slice(0,5).map((article) => <button type="button" key={getArticleKey(article)} onClick={() => openStory(article)}><span>{article.title || "Read story"}</span><small>{formatDate(article.readAt)}</small></button>) : <p>Stories you open will appear here.</p>}</div>}</section>
        <section className="bookmark-read-later"><div><h2>Save more.<br />Read later.</h2><p>Keep your favorite news for anytime.</p><Link to="/">Explore headlines <FaArrowRight /></Link></div><FaBookOpen className="bookmark-reader-art" /></section>
      </aside>
    </div>
  );
}

export default Bookmarks;
