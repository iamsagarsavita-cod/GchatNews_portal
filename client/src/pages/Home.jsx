import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowRight,
  FaBolt,
  FaBookmark,
  FaChevronRight,
  FaChevronLeft,
  FaFire,
  FaFilter,
  FaLayerGroup,
  FaNewspaper,
  FaWhatsapp,
} from "react-icons/fa";
import {
  getTopHeadlines,
  getCategoryNews,
  searchNews,
} from "../services/apiService";
import { categories } from "../data/categories";
import { isBookmarked, toggleBookmark } from "../utils/bookmarks";
import Loader from "../components/Loader";
import NewsCard from "../components/NewsCard";

const DEFAULT_COUNTRY = "in";
const DEFAULT_LANGUAGE = "en";
const DEFAULT_SORT = "publishedAt";
const countryNames = { us: "United States", in: "India", gb: "United Kingdom", ca: "Canada", au: "Australia" };
const languageNames = { en: "English", hi: "Hindi", fr: "French", de: "German" };
const fallbackImage = "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1400&q=85";

function cacheArticle(article) {
  try {
    sessionStorage.setItem("newshub-current-article", JSON.stringify(article));
  } catch {
    // Article details can still open through router state when storage is unavailable.
  }
}

function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [newsData, setNewsData] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [category, setCategory] = useState("general");
  const [isSearching, setIsSearching] = useState(Boolean(location.state?.search));
  const [submittedSearch, setSubmittedSearch] = useState(location.state?.search || "");
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [sortBy, setSortBy] = useState(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [heroSaved, setHeroSaved] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    if (location.state?.search) {
      const value = location.state.search;
      setSubmittedSearch(value);
      setIsSearching(true);
      setCategory("general");
    } else if (location.state?.category) {
      setCategory(location.state.category);
      setSubmittedSearch("");
      setIsSearching(false);
    }
  }, [location.key, location.state]);

  const fetchNews = useCallback(async ({
    pageToLoad = 1,
    append = false,
    searchTerm,
    sort,
    selectedCategory,
    selectedCountry,
    selectedLanguage,
  } = {}) => {
    try {
      if (append) setLoadingMore(true);
      else setLoading(true);
      const options = {
        country: selectedCountry,
        language: selectedLanguage,
        page: pageToLoad,
        sortBy: sort,
      };
      let data;
      if (searchTerm) data = await searchNews(searchTerm, options);
      else if (selectedCategory === "general") data = await getTopHeadlines(options);
      else data = await getCategoryNews(selectedCategory, options);
      setLoadError("");
      const stories = Array.isArray(data) ? data : [];
      const sorted = sort === "relevance"
        ? stories
        : [...stories].sort((first, second) =>
            new Date(second.publishedAt || 0) - new Date(first.publishedAt || 0),
          );
      setNewsData((current) => (append ? [...current, ...sorted] : sorted));
      setPage(pageToLoad);
      setHasMore(stories.length === 9);
    } catch (error) {
      const message = error?.message || "News could not load. Check your connection and try again.";
      setLoadError(message);
      toast.error(message, { toastId: "news-load-error" });
      if (!append) setNewsData([]);
      setHasMore(false);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => fetchNews({
      pageToLoad: 1,
      searchTerm: isSearching ? submittedSearch : "",
      sort: sortBy,
      selectedCategory: category,
      selectedCountry: country,
      selectedLanguage: language,
    }), 220);
    return () => clearTimeout(debounce);
  }, [category, country, fetchNews, isSearching, language, sortBy, submittedSearch]);

  useEffect(() => {
    setHeroIndex(0);
    setHeroSaved(isBookmarked(newsData[0]));
  }, [newsData]);

  const moveHero = (direction) => {
    const count = Math.min(newsData.length, 5);
    if (count < 2) return;
    const nextIndex = (heroIndex + direction + count) % count;
    setHeroIndex(nextIndex);
    setHeroSaved(isBookmarked(newsData[nextIndex]));
  };
  const clearSearch = () => {
    setSubmittedSearch("");
    setIsSearching(false);
  };
  const chooseCategory = (value) => {
    setSubmittedSearch("");
    setIsSearching(false);
    setCategory(value);
  };
  const loadMore = () => fetchNews({
    pageToLoad: page + 1,
    append: true,
    searchTerm: isSearching ? submittedSearch : "",
    sort: sortBy,
    selectedCategory: category,
    selectedCountry: country,
    selectedLanguage: language,
  });
  const openStory = (article) => {
    const id = article.id || article.url || article.title;
    cacheArticle(article);
    navigate("/news/" + encodeURIComponent(id), { state: { news: article } });
  };
  const toggleHeroBookmark = () => {
    const article = newsData[heroIndex];
    if (!article) return;
    try {
      const saved = toggleBookmark(article);
      setHeroSaved(saved);
      window.dispatchEvent(new Event("bookmarks-updated"));
      toast.success(saved ? "Article saved." : "Article removed from bookmarks.");
    } catch {
      toast.error("This article could not be saved in this browser.");
    }
  };
  const heroStory = newsData[heroIndex] || newsData[0];
  const activeCategory = categories.find((item) => item.id === category)?.label || category;
  const activeFilters = isSearching || category !== "general" || country !== DEFAULT_COUNTRY || language !== DEFAULT_LANGUAGE || sortBy !== DEFAULT_SORT;

  return (
    <div className="page-wrap home-page">
      {isSearching && (
        <div className="search-result-heading">
          <span>Search results for <strong>“{submittedSearch}”</strong></span>
          <button type="button" className="text-button" onClick={clearSearch}>Clear search</button>
        </div>
      )}
      <div className="home-dashboard">
        <section className="home-primary">
          {loading ? <div className="home-loading"><Loader /></div> : newsData.length > 0 ? (
            <>
              <article className="hero-news">
                <img className="hero-news-image" src={heroStory?.image || fallbackImage} alt="" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackImage; }} />
                <div className="hero-news-copy">
                  <span className="breaking-badge"><span /> {isSearching ? "Search result" : "Breaking News"}</span>
                  <h2>{heroStory?.title || "Top headline"}</h2>
                  <p>{heroStory?.description || "Open the story to read the latest from its publisher."}</p>
                  <div className="hero-meta"><span>{heroStory?.source?.name || "GchatNews"}</span><span>{heroStory?.publishedAt ? new Date(heroStory.publishedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "Latest"}</span></div>
                  <button type="button" className="button-primary" onClick={() => openStory(heroStory)}><span>Read Full Story</span><FaArrowRight /></button>
                </div>
                <button type="button" className="hero-bookmark" aria-label={heroSaved ? "Remove bookmark" : "Save article"} aria-pressed={heroSaved} onClick={toggleHeroBookmark}><FaBookmark /></button>
                {newsData.length > 1 && <><button type="button" className="hero-carousel-arrow hero-carousel-prev" aria-label="Previous headline" onClick={() => moveHero(-1)}><FaChevronLeft /></button><button type="button" className="hero-carousel-arrow hero-carousel-next" aria-label="Next headline" onClick={() => moveHero(1)}><FaChevronRight /></button><div className="hero-dots">{newsData.slice(0,5).map((story,index) => <button key={story.url || index} type="button" aria-label={`Show headline ${index + 1}`} aria-current={heroIndex === index ? "true" : undefined} onClick={() => { setHeroIndex(index); setHeroSaved(isBookmarked(story)); }} />)}</div></>}
              </article>

              <div className="section-heading home-headline-heading"><h2><FaFire className="heading-flame" />Top Headlines</h2><Link className="section-link" to="/categories">View All <FaArrowRight /></Link></div>
              {filtersOpen && <section className="filter-panel" aria-label="News filters"><label>Country<select value={country} onChange={(event) => setCountry(event.target.value)}><option value="us">United States</option><option value="in">India</option><option value="gb">United Kingdom</option><option value="ca">Canada</option><option value="au">Australia</option></select></label><label>Language<select value={language} onChange={(event) => setLanguage(event.target.value)}><option value="en">English</option><option value="hi">Hindi</option><option value="fr">French</option><option value="de">German</option></select></label><label>Sort by<select value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="publishedAt">Newest first</option><option value="relevance">Most relevant</option></select></label></section>}
              <div className="headline-grid">{newsData.slice(1,6).map((article,index) => <NewsCard key={article.url || article.id || index} news={article} />)}</div>
              <section className="latest-news-panel">
                <div className="latest-news-heading"><h2><span><FaNewspaper /></span>Latest News</h2><button type="button" className="section-link" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}><FaFilter /> Filters</button></div>
                <div className="latest-news-list">{newsData.slice(5,8).map((article,index) => <NewsCard key={article.url || article.id || `latest-${index}`} news={article} compact />)}</div>
                {hasMore && <button type="button" className="latest-more" onClick={loadMore} disabled={loadingMore}>{loadingMore ? "Loading..." : "Load more headlines →"}</button>}
              </section>
            </>
          ) : (
            <section className="empty-state"><div><h2>{loadError ? "Headlines are unavailable" : "No stories found"}</h2><p>{loadError || "Try a different topic or clear the current filters to see more headlines."}</p><button type="button" className="button-primary" onClick={() => (activeFilters ? chooseCategory("general") : fetchNews({ pageToLoad: 1, sort: sortBy, selectedCategory: category, selectedCountry: country, selectedLanguage: language }))}>{loadError ? "Try again" : "Reset filters"}</button></div></section>
          )}
          <div className="home-context"><span>{isSearching ? "Search" : activeCategory}</span><span>{countryNames[country] || country}</span><span>{languageNames[language] || language}</span>{activeFilters && <button type="button" className="text-button" onClick={() => { clearSearch(); chooseCategory("general"); setCountry(DEFAULT_COUNTRY); setLanguage(DEFAULT_LANGUAGE); setSortBy(DEFAULT_SORT); }}>Clear filters</button>}</div>
        </section>

        <aside className="home-rail">
          <section className="rail-panel trending-panel">
            <div className="rail-heading"><h2><FaBolt className="trending-bolt" />Trending Now</h2><Link to="/categories">View All <FaArrowRight /></Link></div>
            {(newsData.slice(1,4).length ? newsData.slice(1,4) : []).map((article,index) => <button type="button" className="trending-story" key={article.url || index} onClick={() => openStory(article)}><span className={`trend-rank rank-${index + 1}`}>{index + 1}</span><span className="trending-copy"><strong>{article.title}</strong><small>{index + 2}h ago</small></span><img src={article.image || fallbackImage} alt="" /></button>)}
            {!newsData.length && <div className="rail-loading"><Loader /></div>}
          </section>

          <section className="rail-panel explore-panel">
            <div className="rail-heading"><h2><FaLayerGroup className="category-stack" />Explore Categories</h2><Link to="/categories" aria-label="View all categories"><FaArrowRight /></Link></div>
            <div className="rail-category-grid">{categories.slice(1,9).map(({id,label,Icon}) => <button key={id} type="button" onClick={() => chooseCategory(id)}><Icon /><span>{label}</span></button>)}</div>
          </section>

          <section className="home-whatsapp-promo">
            <div className="home-wa-icon"><FaWhatsapp aria-hidden="true" /></div><div className="home-wa-copy"><p>Your News.<br />Your Interests.<br /><strong>Delivered on WhatsApp</strong></p><span>Get personalized news updates on your WhatsApp every day.</span><Link to="/whatsapp-digest">Explore WhatsApp Digest <FaArrowRight /></Link></div><div className="home-wa-phone"><span>GchatNews</span><b>✓ Your Daily News Digest is here!</b><small>Business · Technology · Sports</small></div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default Home;
