import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { IoMdArrowBack } from "react-icons/io";
import { FaShareAlt, FaBookmark } from "react-icons/fa";
import { toast } from "react-toastify";
import {
  getArticleKey,
  getBookmarks,
  isBookmarked,
  recordReadArticle,
  toggleBookmark,
} from "../utils/bookmarks";

const readSessionArticle = (articleId) => {
  try {
    const stored = JSON.parse(
      sessionStorage.getItem("newshub-current-article") || "null",
    );
    return stored &&
      String(stored.id || stored.url || stored.title) === articleId
      ? stored
      : null;
  } catch {
    return null;
  }
};
const NewsDetails = () => {
  const { id = "" } = useParams();
  const location = useLocation();
  const [newsData] = useState(
    () =>
      location.state?.news ||
      readSessionArticle(id) ||
      getBookmarks().find((item) => String(getArticleKey(item)) === id) ||
      null,
  );
  const [bookmarked, setBookmarked] = useState(() => isBookmarked(newsData));
  useEffect(() => { if (newsData) recordReadArticle(newsData); }, [newsData]);
  if (!newsData) {
    return (
      <div className="page-wrap empty-shell">
        <div><h1>This article is unavailable</h1>
          <p>Open a story from GchatNews to see its details. Some publisher links may have expired.</p>
          <Link to="/" className="button-primary">Explore the latest news</Link>
        </div>
      </div>
    );
  }
  const articleText =
    `${newsData.description || ""} ${newsData.content || ""}`.trim();
  const readingTime = Math.max(
    1,
    Math.ceil(articleText.split(/\s+/).filter(Boolean).length / 200),
  );
  const publishedDate = newsData.publishedAt
    ? new Date(newsData.publishedAt)
    : null;
  const sourceUrl = /^https?:\/\//i.test(newsData.url || "")
    ? newsData.url
    : null;
  const shareArticle = async () => {
    try {
      if (navigator.share)
        await navigator.share({
          title: newsData.title,
          text: newsData.description,
          url: sourceUrl || window.location.href,
        });
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(sourceUrl || window.location.href);
        toast.success("Article link copied.");
      } else toast.info("Sharing is not available in this browser.");
    } catch (error) {
      if (error.name !== "AbortError")
        toast.error("Could not share this article.");
    }
  };
  const handleBookmark = () => {
    try {
      const saved = toggleBookmark(newsData);
      setBookmarked(saved);
      window.dispatchEvent(new Event("bookmarks-updated"));
      toast.success(
        saved ? "Article saved." : "Article removed from saved list.",
      );
    } catch {
      toast.error(
        "Browser storage is unavailable; this article could not be saved.",
      );
    }
  };

  const related = getBookmarks().filter((item) => getArticleKey(item) !== getArticleKey(newsData)).slice(0, 4);
  return (
    <div className="page-wrap">
      <div className="article-toolbar"><Link className="section-link" to="/"><IoMdArrowBack /> Back to headlines</Link>
        <div className="article-actions"><button className="button-secondary" type="button" aria-pressed={bookmarked} onClick={handleBookmark}><FaBookmark /> {bookmarked ? "Saved" : "Save"}</button><button className="button-secondary" type="button" onClick={shareArticle}><FaShareAlt /> Share</button></div>
      </div>
      <div className="article-layout">
        <article className="article-panel">
          <img src={newsData.image || "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80"} alt="" className="article-cover" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80"; }} />
          <div className="article-content">
            <p className="eyebrow">{newsData.source?.name || "News source"}</p>
            <h1>{newsData.title || "Untitled story"}</h1>
            <div className="article-meta"><span>{newsData.author ? `By ${newsData.author}` : "Author unavailable"}</span><span>·</span><span>{publishedDate && !Number.isNaN(publishedDate.getTime()) ? publishedDate.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "Publication date unavailable"}</span><span>·</span><span>{readingTime} min read</span></div>
            <p className="article-summary">{newsData.description || "No summary is available for this story."}</p>
            {newsData.content && <p className="article-body-copy">{newsData.content}</p>}
            <p className="article-note">Reading time is an estimate based on text supplied by the news API. The full story is available from its original publisher.</p>
            <div className="article-source-row">{sourceUrl ? <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="button-primary">Read full story at {newsData.source?.name || "publisher"}</a> : <p className="article-note">Original publisher link is unavailable.</p>}</div>
          </div>
        </article>
        <aside className="feature-panel related-panel"><p className="eyebrow">YOUR READING LIST</p><h2>Related saved stories</h2>{related.length ? related.map((item) => <Link className="related-story" key={getArticleKey(item)} to={`/news/${encodeURIComponent(getArticleKey(item))}`} state={{ news: item }}><img src={item.image || "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=160&q=70"} alt="" /><span><strong>{item.title}</strong><small>{item.source?.name || "Saved story"}</small></span></Link>) : <p>Save a few stories and they will appear here for quick access.</p>}<Link className="section-link" to="/bookmarks">Open bookmarks <span>→</span></Link></aside>
      </div>
    </div>
  );
};
export default NewsDetails;
