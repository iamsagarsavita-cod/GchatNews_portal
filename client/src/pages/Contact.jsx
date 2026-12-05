import { useState } from "react";
import { FaArrowRight, FaBookmark, FaBug, FaCommentDots, FaEnvelope, FaGlobe, FaRegNewspaper } from "react-icons/fa";
import { toast } from "react-toastify";

const topics = [
  { title: "General questions", description: "Questions about GchatNews.", Icon: FaEnvelope, subject: "General query" },
  { title: "Share feedback", description: "Ideas to improve your experience.", Icon: FaCommentDots, subject: "Feedback" },
  { title: "Report an issue", description: "Let us know if something is not working.", Icon: FaBug, subject: "Report an issue" },
];
const faqs = [
  { question: "Why is an article unavailable?", answer: "The publisher may have removed the story, changed its link, or limited access. GchatNews links to stories hosted by their original publishers.", Icon: FaRegNewspaper },
  { question: "How do bookmarks work?", answer: "Bookmarks are saved in this browser. Open the Bookmarks page on this device to find them again.", Icon: FaBookmark },
  { question: "Where does the news come from?", answer: "GchatNews requests article listings through the configured GNews API and links to the original publisher.", Icon: FaGlobe },
];
const emptyForm = { name: "", email: "", subject: "", message: "" };

function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSubmitted(false);
  };
  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = "Enter your name.";
    if (!form.email.trim()) next.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (!form.subject.trim()) next.subject = "Add a subject.";
    if (!form.message.trim()) next.message = "Write a message.";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please check the highlighted fields.");
      return;
    }
    setSending(true);
    try {
      const response = await fetch("https://formsubmit.co/ajax/sagarsupport1@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          _subject: "GchatNews contact: " + form.subject.trim(),
          _template: "table",
          _honey: "",
        }),
      });
      const result = await response.json();
      if (!response.ok || result.success === false) throw new Error("Message delivery failed");
      setForm(emptyForm);
      setSubmitted(true);
      toast.success("Your message has been received.");
    } catch {
      toast.error("We could not send your message. Please try again.");
    } finally {
      setSending(false);
    }
  };
  const field = (name, label, props = {}) => (
    <label className="form-field" key={name}>
      {label}
      <input name={name} value={form[name]} onChange={update} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? name + "-error" : undefined} {...props} />
      {errors[name] && <span className="form-error" id={name + "-error"}>{errors[name]}</span>}
    </label>
  );

  return (
    <div className="page-wrap contact-page">
      <header className="page-heading"><div><p className="eyebrow">CONTACT GCHATNEWS</p><h1>We'd love to hear from you.</h1><p>Questions, feedback, or something to report? Choose a topic or send us a note.</p></div></header>
      <section className="contact-topic-grid" aria-label="Contact topics">
        {topics.map(({ title, description, Icon, subject }) => <button key={title} type="button" className="contact-topic" onClick={() => { setForm((current) => ({ ...current, subject })); document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth", block: "center" }); }}><Icon aria-hidden="true" /><span><strong>{title}</strong><small>{description}</small></span></button>)}
      </section>
      <div className="contact-columns contact-main-grid">
        <section className="contact-card" id="contact-form">
          <p className="eyebrow">SEND A MESSAGE</p><h2>How can we help?</h2>
          {submitted && <p className="contact-success" role="status">Your message has been sent. Thanks for getting in touch.</p>}
          <form className="form-grid" onSubmit={submit} noValidate>
            <div className="form-grid two-up">{field("name", "Name", { autoComplete: "name", placeholder: "Your name" })}{field("email", "Email address", { autoComplete: "email", type: "email", placeholder: "you@example.com" })}</div>
            {field("subject", "Subject", { placeholder: "What is this about?" })}
            <label className="form-field">Message<textarea name="message" value={form.message} onChange={update} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : undefined} placeholder="Write your message..." />{errors.message && <span className="form-error" id="message-error">{errors.message}</span>}</label>
            <button type="submit" className="button-primary" disabled={sending} aria-busy={sending}>{sending ? "Sending..." : "Send message"} <FaArrowRight /></button>
            <p className="form-note">This form uses FormSubmit for email delivery. Avoid including sensitive personal information.</p>
          </form>
        </section>
        <aside className="contact-faq">
          <div className="contact-card"><p className="eyebrow">QUICK ANSWERS</p><h2>Frequently asked questions</h2>
            <div className="faq-list">{faqs.map(({ question, answer, Icon }) => <details key={question} className="faq-item"><summary><Icon /><span>{question}</span><b>+</b></summary><p>{answer}</p></details>)}</div>
          </div>
          <div className="contact-help"><strong>Need another way to reach us?</strong><p>Send your question through the form and our team will follow up at your email address.</p></div>
        </aside>
      </div>
    </div>
  );
}

export default Contact;
