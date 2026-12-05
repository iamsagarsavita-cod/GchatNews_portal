const BOOKMARKS_KEY = "newshub-bookmarks";
const READING_HISTORY_KEY = "gchatnews-reading-history";
export const getArticleKey = (article) =>
  article?.url || article?.id || article?.title;

export const getBookmarks = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]");
    return Array.isArray(stored)
      ? stored.filter((item) => item && typeof item === "object")
      : [];
  } catch {
    return [];
  }
};

export const saveBookmarks = (articles) => {
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(articles));
    return true;
  } catch {
    return false;
  }
};

export const getReadingHistory = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(READING_HISTORY_KEY) || "[]");
    return Array.isArray(stored) ? stored.filter((item) => item && typeof item === "object") : [];
  } catch {
    return [];
  }
};

export const recordReadArticle = (article) => {
  const key = getArticleKey(article);
  if (!key) return;
  try {
    const next = [
      { ...article, readAt: new Date().toISOString() },
      ...getReadingHistory().filter((item) => getArticleKey(item) !== key),
    ].slice(0, 30);
    localStorage.setItem(READING_HISTORY_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("reading-history-updated"));
  } catch {
    // Reading history is optional; the article remains available for this session.
  }
};

export const isBookmarked = (article) => {
  const key = getArticleKey(article);
  return (
    Boolean(key) && getBookmarks().some((saved) => getArticleKey(saved) === key)
  );
};

export const toggleBookmark = (article) => {
  const saved = getBookmarks();
  const key = getArticleKey(article);
  if (!key) return false;
  const alreadySaved = saved.some((item) => getArticleKey(item) === key);
  const next = alreadySaved
    ? saved.filter((item) => getArticleKey(item) !== key)
    : [{ ...article, savedAt: new Date().toISOString() }, ...saved];
  if (!saveBookmarks(next)) throw new Error("Browser storage is unavailable");
  return !alreadySaved;
};
