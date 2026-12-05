import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowRight, FaChevronRight, FaClock, FaFire, FaGlobeAmericas, FaLayerGroup } from "react-icons/fa";
import { categories } from "../data/categories";
import { getTopHeadlines } from "../services/apiService";
import Loader from "../components/Loader";

const categoryImages = {
  business: "photo-1486406146926-c627a92ad1ab",
  technology: "photo-1518770660439-4636190af475",
  sports: "photo-1461896836934-ffe607ba8211",
  world: "photo-1526778548025-fa2f459cd5c1",
  nation: "photo-1524492412937-b28074a5d7da",
  health: "photo-1505751172876-fa1923c5c528",
  science: "photo-1532094349884-543bc11b234d",
  entertainment: "photo-1489599849927-2ee91cede3ba",
};
const popularIds = ["business", "technology", "sports", "world", "entertainment"];

function timeAgo(date) {
  if (!date) return "Latest";
  const timestamp = new Date(date).getTime();
  if (!Number.isFinite(timestamp)) return "Latest";
  const hours = Math.max(1, Math.floor((Date.now() - timestamp) / 3_600_000));
  return hours < 24 ? `${hours}h ago` : `${Math.floor(hours / 24)}d ago`;
}

function Categories() {
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const selectCategory = (category) => navigate("/", { state: { category } });

  useEffect(() => {
    let active = true;
    getTopHeadlines({ country: "in", language: "en" })
      .then((articles) => { if (active) setTrending(articles.slice(0, 4)); })
      .catch(() => { if (active) setTrending([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const openStory = (article) => {
    const id = article.id || article.url || article.title;
    try { sessionStorage.setItem("newshub-current-article", JSON.stringify(article)); } catch { /* Router state still carries the story. */ }
    navigate(`/news/${encodeURIComponent(id)}`, { state: { news: article } });
  };

  return (
    <div className="page-wrap categories-dashboard">
      <section className="categories-hero" aria-labelledby="categories-title">
        <div className="categories-hero-mark"><FaLayerGroup /></div>
        <div className="categories-hero-copy"><p>FIND YOUR NEXT STORY</p><h1 id="categories-title">News <span>Categories</span></h1><p>Explore news from your favorite categories</p></div>
        <div className="categories-globe-art" aria-hidden="true"><FaGlobeAmericas /></div>
        <div className="categories-hero-slogan">Discover.<br />Read. Stay Informed.<span /></div>
      </section>

      <section className="all-categories-section" id="all-categories">
        <header className="categories-section-heading"><h2><span />All Categories</h2><button type="button" onClick={() => selectCategory("general")}>View Top Headlines <FaArrowRight /></button></header>
        <div className="category-info-grid" aria-label="All news categories">
          {categories.filter(({ id }) => id !== "general").map(({ id, label, Icon, description, tone }) => <button type="button" className={`category-info-card tone-${tone}`} key={id} onClick={() => selectCategory(id)}><span className="category-info-icon"><Icon /></span><span className="category-info-copy"><strong>{label}</strong><small>{description}</small></span><span className="category-info-arrow"><FaArrowRight /></span></button>)}
        </div>
      </section>

      <div className="categories-lower-grid">
        <section className="categories-lower-panel popular-categories-panel">
          <header className="categories-lower-heading"><h2><FaStarMark />Popular Categories</h2><button type="button" onClick={() => document.getElementById("all-categories")?.scrollIntoView({ behavior: "smooth" })}>View More <FaArrowRight /></button></header>
          <div className="popular-category-tiles">{popularIds.map((id) => { const item = categories.find((category) => category.id === id); if (!item) return null; return <button type="button" className="popular-category-tile" key={id} onClick={() => selectCategory(id)}><span className="popular-category-image" style={{ backgroundImage: `linear-gradient(0deg,rgba(6,20,45,.24),rgba(6,20,45,0)),url(https://images.unsplash.com/${categoryImages[id]}?auto=format&fit=crop&w=500&q=80)` }} /><strong>{item.label}</strong><small>{item.description.split(",")[0]}</small></button>; })}</div>
        </section>

        <section className="categories-lower-panel trending-categories-panel">
          <header className="categories-lower-heading"><h2><FaFire />Trending in Categories</h2><Link to="/">View News <FaArrowRight /></Link></header>
          <div className="category-trending-list">
            {loading ? <div className="category-trending-loading"><Loader /></div> : trending.length ? trending.map((article, index) => <button className="category-trending-row" type="button" key={article.url || article.id || index} onClick={() => openStory(article)}><span className={`category-trending-rank rank-${index + 1}`}>{index + 1}</span><strong>{article.title || "Latest headline"}</strong><small><FaClock />{timeAgo(article.publishedAt)}</small><FaChevronRight className="category-trending-arrow" /></button>) : <p className="category-trending-empty">Trending headlines are unavailable right now.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}

function FaStarMark() {
  return <span className="category-star-mark" aria-hidden="true">★</span>;
}

export default Categories;
