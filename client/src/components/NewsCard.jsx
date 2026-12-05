import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBookmark, FaShareAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import { isBookmarked, toggleBookmark } from "../utils/bookmarks";

const fallbackImage = "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=900&q=80";

function NewsCard({ news, confirmRemoval = false, compact = false }) {
  const navigate = useNavigate();
  const [bookmarked, setBookmarked] = useState(() => isBookmarked(news));
  if (!news) return null;
  const articleId = news.id || news.url || news.title;
  const readingText = news.content || news.description || "";
  const readingTime = Math.max(1, Math.ceil(readingText.split(/\s+/).filter(Boolean).length / 200));

  const openArticle = () => {
    try {
      sessionStorage.setItem("newshub-current-article", JSON.stringify(news));
    } catch {
      // Router state still carries this article to the detail screen.
    }
    navigate("/news/" + encodeURIComponent(articleId), { state: { news } });
  };
  const handleBookmark = () => {
    if (bookmarked && confirmRemoval && !window.confirm("Remove this story from your bookmarks?")) return;
    try {
      const saved = toggleBookmark(news);
      setBookmarked(saved);
      window.dispatchEvent(new Event("bookmarks-updated"));
      toast.success(saved ? "Story saved to bookmarks." : "Story removed from bookmarks.");
    } catch {
      toast.error("This story could not be saved in this browser.");
    }
  };
  const shareArticle = async () => {
    try {
      if (navigator.share) await navigator.share({ title: news.title, text: news.description, url: news.url });
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(news.url);
        toast.success("Story link copied.");
      } else toast.info("Open the story to copy its link.");
    } catch (error) {
      if (error.name !== "AbortError") toast.error("Could not share this story.");
    }
  };
  const published = news.publishedAt
    ? new Date(news.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : "Latest";

  if (compact) {
    return (
      <article className="news-card compact">
        <button type="button" className="compact-news-image" onClick={openArticle} aria-label={"Read " + (news.title || "news story")}>
          <img src={news.image || fallbackImage} alt="" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackImage; }} />
        </button>
        <div className="compact-news-copy"><h3 className="news-card-title"><button type="button" onClick={openArticle}>{news.title || "Untitled story"}</button></h3><p>{news.description || "Open this story for more details."}</p></div>
        <time>{published}</time>
        <button type="button" className="compact-bookmark" aria-label={bookmarked ? "Remove bookmark" : "Save bookmark"} aria-pressed={bookmarked} onClick={handleBookmark}><FaBookmark /></button>
      </article>
    );
  }

  return (
    <article className="news-card">
      <button type="button" className="news-card-image-wrap" onClick={openArticle} aria-label={"Read " + (news.title || "news story")}>
        <img
          className="news-card-image"
          src={news.image || fallbackImage}
          alt=""
          loading="lazy"
          onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackImage; }}
        />
        <span className="news-card-category">{news.source?.name || "News"}</span>
      </button>
      <div className="news-card-body">
        <h3 className="news-card-title"><button type="button" onClick={openArticle}>{news.title || "Untitled story"}</button></h3>
        <div className="news-card-meta">
          <span>{published} · {readingTime} min</span>
          <div className="news-card-actions">
            <button type="button" className="small-icon-button" aria-label={bookmarked ? "Remove bookmark" : "Save bookmark"} aria-pressed={bookmarked} onClick={handleBookmark}><FaBookmark /></button>
            <button type="button" className="small-icon-button" aria-label={"Share " + (news.title || "story")} onClick={shareArticle}><FaShareAlt /></button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default NewsCard;
