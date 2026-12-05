import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="page-wrap empty-shell">
      <div><p className="eyebrow">GCHATNEWS</p><h1>404 · Page not found</h1><p>The page you requested could not be found.</p><Link to="/" className="button-primary">Back to GchatNews</Link></div>
    </div>
  );
}

export default NotFound;
