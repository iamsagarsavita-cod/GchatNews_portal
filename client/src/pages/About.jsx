import { Link } from "react-router-dom";
import { FaArrowRight, FaBookmark, FaBolt, FaBullseye, FaGlobe, FaMobileAlt, FaNewspaper, FaShieldAlt, FaStar, FaThLarge, FaBullseye as FaTarget, FaEye, FaYoutube, FaInstagram, FaLinkedin, FaTimes } from "react-icons/fa";

const features = [
  { title: "Real-time updates", text: "Follow current headlines as the story develops.", Icon: FaBolt, tone: "blue" },
  { title: "Wide categories", text: "Explore business, technology, sport and more.", Icon: FaThLarge, tone: "violet" },
  { title: "Your reading list", text: "Save useful stories and return to them later.", Icon: FaBookmark, tone: "green" },
  { title: "WhatsApp Digest", text: "Get a personal news briefing on your schedule.", Icon: FaMobileAlt, tone: "mint" },
  { title: "Trusted sources", text: "Read reporting from its original publisher.", Icon: FaStar, tone: "amber" },
];

function About() {
  return (
    <div className="page-wrap about-page">
      <section className="about-hero">
        <div className="about-hero-copy">
          <p className="eyebrow"><span className="about-brand-mini">N</span> ABOUT GCHATNEWS</p>
          <h1>Gchat<span>News</span></h1><p className="about-tagline">Read. Learn. Grow.</p>
          <h2>Your trusted source for the latest news</h2>
          <p>GchatNews is a modern news portal designed to keep you informed, updated and ahead. From trending topics to in-depth analysis, we bring the world closer to you.</p>
          <Link to="/" className="button-primary">Explore the latest news <FaArrowRight /></Link>
        </div>
        <div className="about-art" aria-hidden="true"><span className="about-art-paper"><FaNewspaper /></span><span className="about-art-globe"><FaGlobe /></span><span className="about-art-label">A world of stories, in one place</span></div>
      </section>

      <section className="about-feature-section">
        <div className="section-heading"><div><p className="eyebrow">WHAT YOU CAN DO</p><h2>Our key features</h2></div></div>
        <div className="about-feature-grid about-feature-grid-five">
          {features.map(({ title, text, Icon, tone }) => <article className={`about-feature about-tone-${tone}`} key={title}><span className="about-feature-icon"><Icon aria-hidden="true" /></span><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section className="about-columns about-story-grid">
        <article className="feature-panel about-mission"><span className="about-story-icon"><FaTarget /></span><p className="eyebrow">OUR MISSION</p><h2>Make important stories easier to find.</h2><p>To empower readers with accurate, timely and relevant news, helping them stay informed, make better decisions and be part of a knowledgeable community.</p><span className="about-watermark"><FaBullseye /></span></article>
        <article className="feature-panel about-vision"><span className="about-story-icon"><FaEye /></span><p className="eyebrow">OUR VISION</p><h2>A more thoughtful daily news habit.</h2><p>To become a trusted and useful news platform, delivering personal news experiences for every reader, everywhere.</p><span className="about-mountain">G</span></article>
        <article className="feature-panel about-social"><p className="eyebrow">STAY CONNECTED</p><h2>Let's stay connected.</h2><p>Follow along for product updates and reading inspiration.</p><div className="about-social-links"><a href="https://www.youtube.com" aria-label="YouTube"><FaYoutube /></a><a href="https://x.com" aria-label="X"><FaTimes /></a><a href="https://www.linkedin.com" aria-label="LinkedIn"><FaLinkedin /></a><a href="https://www.instagram.com" aria-label="Instagram"><FaInstagram /></a></div></article>
      </section>
      <div className="about-legal"><span>© {new Date().getFullYear()} GchatNews. All rights reserved.</span><span><Link to="/settings">Privacy & data</Link><i /> <Link to="/contact">Contact us</Link></span></div>
      <p className="about-footnote"><FaShieldAlt /> News articles link to their original publishers. GchatNews does not own the reported stories.</p>
    </div>
  );
}

export default About;
