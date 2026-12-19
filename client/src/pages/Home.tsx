import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUpRight, Check, ChevronLeft, ChevronRight, Clock3, Dumbbell, Instagram, MapPin, Menu, MessageCircle, Play, Quote, ShieldCheck, Sparkles, X } from "lucide-react";
import { trpc } from "@/lib/trpc";

const gallery = [
  { src: "/media/gallery-interior.jpg", label: "The floor", category: "space" },
  { src: "/media/about-athlete.jpg", label: "Strength", category: "training" },
  { src: "/media/gallery-equipment.jpg", label: "The tools", category: "space" },
  { src: "/media/gallery-trainer.jpg", label: "Coaching", category: "training" },
  { src: "/media/gallery-cardio.jpg", label: "Conditioning", category: "space" },
  { src: "/media/gallery-member.jpg", label: "The work", category: "training" },
  { src: "/media/gallery-weights.jpg", label: "Heavy days", category: "training" },
  { src: "/media/gallery-atmosphere.jpg", label: "After hours", category: "mood" },
];

const plans = [
  { title: "Monthly", kicker: "01", note: "Flexible entry", features: ["Full gym access", "Strength + cardio zones", "Beginner-friendly orientation"] },
  { title: "Quarterly", kicker: "02", note: "Build momentum", features: ["Everything in Monthly", "Priority floor orientation", "Progress check-in"] },
  { title: "Half-yearly", kicker: "03", note: "Stay consistent", features: ["Everything in Quarterly", "Long-term training rhythm", "Member community access"] },
  { title: "Annual", kicker: "04", note: "Make it your base", features: ["Everything in Half-yearly", "Best long-term value", "Transformation mindset"] },
  { title: "Personal training", kicker: "05", note: "Train with intent", features: ["One-to-one guidance", "Form and movement focus", "Plan set with your coach"] },
];

const hours = ["Monday|6 AM – 11 PM", "Tuesday|6 AM – 11 PM", "Wednesday|6 AM – 11 PM", "Thursday|6 AM – 11 PM", "Friday|6 AM – 11 PM", "Saturday|6 AM – 11 PM", "Sunday|Confirm with management"];

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Wordmark({ compact = false }: { compact?: boolean }) {
  return <a className={`wordmark ${compact ? "wordmark--compact" : ""}`} href="#top" aria-label="I GYMHOLIC 2.0 home"><span>I</span><strong>GYMHOLIC</strong><em>2.0</em></a>;
}

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState("all");
  const [gallerySlideIndex, setGallerySlideIndex] = useState(0);
  const [lightbox, setLightbox] = useState<typeof gallery[number] | null>(null);
  const [enquiryStatus, setEnquiryStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [reviewStatus, setReviewStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [reviewIndex, setReviewIndex] = useState(0);
  const [currentDay, setCurrentDay] = useState(0);
  const enquiryMutation = trpc.gym.createEnquiry.useMutation();
  const feedbackMutation = trpc.gym.createFeedback.useMutation();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onScroll = () => {
      if (!video.duration || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const scrollableHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / scrollableHeight));
      video.currentTime = progress * video.duration;
    };
    video.addEventListener("loadedmetadata", onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { video.removeEventListener("loadedmetadata", onScroll); window.removeEventListener("scroll", onScroll); };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setReviewIndex((index) => (index + 1) % 3), 5500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setCurrentDay((new Date().getDay() + 6) % 7);
  }, []);

  const filteredGallery = useMemo(() => galleryFilter === "all" ? gallery : gallery.filter((item) => item.category === galleryFilter), [galleryFilter]);
  useEffect(() => {
    setGallerySlideIndex(0);
  }, [galleryFilter]);

  useEffect(() => {
    if (filteredGallery.length < 2) return;
    const timer = window.setInterval(() => setGallerySlideIndex((index) => (index + 1) % filteredGallery.length), 3200);
    return () => window.clearInterval(timer);
  }, [filteredGallery.length]);

  function moveGallerySlide(direction: number) {
    setGallerySlideIndex((index) => (index + direction + filteredGallery.length) % filteredGallery.length);
  }

  const reviews = [
    { quote: "A serious place to train, but never intimidating. The floor has a good rhythm and the team makes it easy to stay consistent.", name: "Member feedback pending approval", role: "Public reviews will appear here after owner approval" },
    { quote: "Your review can help someone take the first step. Tell us what training at I GYMHOLIC 2.0 feels like.", name: "Community voice", role: "Submit your feedback below" },
    { quote: "No fake promises. Just good equipment, focused sessions and a local community that shows up.", name: "The I GYMHOLIC standard", role: "Built for Santosh Nagar" },
  ];

  function openWhatsApp(message: string) {
    // The official number is intentionally not invented. Admin can wire it when supplied.
    window.alert("WhatsApp number is not configured yet. Please use the enquiry form or call the gym directly.");
    scrollToId("contact");
    void message;
  }

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setEnquiryStatus("sending");
    try {
      await enquiryMutation.mutateAsync({
        fullName: String(form.get("name") ?? ""),
        phone: String(form.get("phone") ?? ""),
        email: String(form.get("email") ?? ""),
        plan: String(form.get("plan") ?? ""),
        message: String(form.get("message") ?? ""),
      });
      formElement.reset();
      setEnquiryStatus("sent");
    } catch {
      setEnquiryStatus("error");
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setReviewStatus("sending");
    try {
      await feedbackMutation.mutateAsync({
        name: String(form.get("name") ?? ""),
        rating: Number(form.get("rating") ?? 5),
        message: String(form.get("feedback") ?? ""),
      });
      formElement.reset();
      setReviewStatus("sent");
    } catch {
      setReviewStatus("error");
    }
  }

  return <div className="site-shell" id="top">
    <video ref={videoRef} className="site-background-video" src="/media/gym-background-user.mp4" poster="/media/about-floor.jpg" muted playsInline preload="metadata" aria-hidden="true" />
    <header className="site-header">
      <Wordmark compact />
      <nav className={menuOpen ? "nav-links nav-links--open" : "nav-links"}>
        {["about", "plans", "student", "gallery", "contact"].map((item) => <a key={item} href={`#${item}`} onClick={() => setMenuOpen(false)}>{item}</a>)}
        <a className="nav-admin" href="/admin">Admin <ArrowUpRight size={14} /></a>
      </nav>
      <button className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
      <button className="header-cta" onClick={() => scrollToId("contact")}>Join now <ArrowUpRight size={15} /></button>
    </header>

    <main>
      <section className="hero" aria-label="I GYMHOLIC 2.0 introduction">
        <div className="hero-scrim" />
        <div className="hero-grid" />
        <div className="hero-content wrap">
          <p className="eyebrow"><span className="eyebrow-dot" /> Santosh Nagar / Hyderabad</p>
          <div className="hero-title-row"><Wordmark /><span className="hero-index">SCROLL TO ENTER / 01—05</span></div>
          <h1>BUILD YOUR<br /><span>BODY.</span> MASTER<br />YOUR <span>MIND.</span></h1>
          <div className="hero-bottom"><p className="hero-copy">A focused training floor for people who are ready to show up. Strength, conditioning and a community that keeps moving.</p><button className="button button--red" onClick={() => scrollToId("plans")}>Explore memberships <ArrowUpRight size={17} /></button></div>
        </div>
        <button className="scroll-cue" onClick={() => scrollToId("about")}><span>Scroll to explore</span><ArrowDown size={18} /></button>
      </section>

      <section className="ticker" aria-label="Gym values"><div className="ticker-track"><span>TRAIN WITH INTENT</span><i>✦</i><span>NO THEATRE. JUST THE WORK.</span><i>✦</i><span>BUILT IN SANTOSH NAGAR</span><i>✦</i><span>TRAIN WITH INTENT</span><i>✦</i><span>NO THEATRE. JUST THE WORK.</span></div></section>

      <section className="section about-section wrap" id="about">
        <div className="section-heading"><p className="eyebrow">01 / The base</p><h2>More than a room<br /><span>full of equipment.</span></h2><p className="section-intro">I GYMHOLIC 2.0 is a straightforward fitness destination in New Santoshnagar: modern equipment, serious sessions and a beginner-friendly environment where every level can find a rhythm.</p></div>
        <div className="about-layout"><div className="image-frame image-frame--large"><img src="/media/about-athlete.jpg" alt="Athlete training with a barbell in a dark gym" /><span className="image-caption">THE WORK / 001</span></div><div className="about-aside"><div className="stat-block"><strong>01</strong><span>Strength<br />training</span></div><div className="stat-block"><strong>02</strong><span>Cardio +<br />conditioning</span></div><div className="stat-block"><strong>03</strong><span>Coaching<br />that listens</span></div><div className="aside-note"><Dumbbell size={22} /><p>Come as you are. Train toward what you want to become.</p></div></div></div>
      </section>

      <section className="section dark-section" id="plans"><div className="wrap"><div className="section-heading section-heading--split"><div><p className="eyebrow">02 / Memberships</p><h2>Choose your<br /><span>next set.</span></h2></div><p className="section-intro">Prices are intentionally shown as Contact for Price until the owner supplies the live menu. Every plan is editable from admin.</p></div><div className="plans-rail">{plans.map((plan) => <article className="plan-card" key={plan.title}><div className="plan-card-top"><span>{plan.kicker}</span><span>{plan.note}</span></div><h3>{plan.title}</h3><div className="plan-price">Contact <small>for price</small></div><ul>{plan.features.map((feature) => <li key={feature}><Check size={15} /> {feature}</li>)}</ul><button className="text-link" onClick={() => scrollToId("contact")}>Ask about this plan <ArrowUpRight size={15} /></button></article>)}</div></div></section>

      <section className="section student-section wrap" id="student"><div className="student-image"><img src="/media/student-group.jpg" alt="Students training together in the gym" /><div className="student-stamp">STUDENT<br />FITNESS<br /><span>CLUB</span></div></div><div className="student-copy"><p className="eyebrow">03 / Student Fitness Club</p><h2>Fitness that fits<br /><span>your student budget.</span></h2><p>Exclusive student membership offers, group joining options and seasonal promotions will live here. No invented discount percentages—only current offers from the gym team.</p><div className="offer-list"><div><Sparkles size={18} /><span>Student-only offers<br /><small>Editable by admin</small></span></div><div><ShieldCheck size={18} /><span>Student ID verification<br /><small>Bring your valid ID</small></span></div><div><MessageCircle size={18} /><span>Ask about group joining<br /><small>WhatsApp CTA ready</small></span></div></div><button className="button button--outline" onClick={() => openWhatsApp("Hello I GYMHOLIC 2.0, I am interested in the student offer.")}>Claim student offer <ArrowUpRight size={17} /></button></div></section>

      <section className="section gallery-section wrap" id="gallery"><div className="section-heading section-heading--split"><div><p className="eyebrow">04 / The gallery</p><h2>See the<br /><span>atmosphere.</span></h2></div><div className="filter-row">{["all", "space", "training", "mood"].map((filter) => <button type="button" key={filter} className={galleryFilter === filter ? "filter filter--active" : "filter"} onClick={() => setGalleryFilter(filter)}>{filter}</button>)}</div></div><div className="gallery-slideshow" aria-label="Gym gallery slideshow"><button type="button" className="gallery-control gallery-control--prev" onClick={() => moveGallerySlide(-1)} aria-label="Previous gallery image"><ChevronLeft /></button><div className="gallery-stage">{filteredGallery.map((item, index) => { let offset = index - gallerySlideIndex; const count = filteredGallery.length; if (offset > count / 2) offset -= count; if (offset < -count / 2) offset += count; const distance = Math.abs(offset); return <button type="button" className="gallery-slide" key={item.src} aria-label={`Open ${item.label} image`} onClick={() => distance === 0 ? setLightbox(item) : setGallerySlideIndex(index)} style={{ transform: `translate(-50%, -50%) translateX(${offset * 250}px) scale(${Math.max(0.7, 1 - distance * 0.12)}) rotateY(${offset * -8}deg)`, opacity: distance > 2 ? 0 : 1, zIndex: 10 - distance, pointerEvents: distance > 2 ? "none" : "auto" }}><img src={item.src} alt={item.label} loading="lazy" /><span>{item.label} <ArrowUpRight size={15} /></span></button>; })}</div><button type="button" className="gallery-control gallery-control--next" onClick={() => moveGallerySlide(1)} aria-label="Next gallery image"><ChevronRight /></button></div><div className="gallery-slideshow-meta"><span>Auto-play / click the centre image to enlarge</span><span>{String(gallerySlideIndex + 1).padStart(2, "0")} / {String(filteredGallery.length).padStart(2, "0")}</span></div></section>

      <section className="section review-section"><div className="wrap review-layout"><div><p className="eyebrow">05 / Member voice</p><h2>Earn your<br /><span>own quote.</span></h2><p className="section-intro">Reviews are submitted for admin approval before they appear publicly. No fake testimonials.</p><button className="button button--outline" onClick={() => scrollToId("review-form")}>Leave feedback <ArrowUpRight size={17} /></button></div><div className="review-card"><Quote className="quote-mark" size={42} /><p>{reviews[reviewIndex].quote}</p><div className="review-meta"><strong>{reviews[reviewIndex].name}</strong><span>{reviews[reviewIndex].role}</span></div><div className="review-controls"><button onClick={() => setReviewIndex((reviewIndex + 2) % 3)} aria-label="Previous review"><ChevronLeft /></button><span>0{reviewIndex + 1} / 03</span><button onClick={() => setReviewIndex((reviewIndex + 1) % 3)} aria-label="Next review"><ChevronRight /></button></div></div></div></section>

      <section className="section contact-section wrap" id="contact"><div className="section-heading"><p className="eyebrow">06 / Start here</p><h2>Make the<br /><span>first move.</span></h2></div><div className="contact-grid"><form className="form-card" onSubmit={submitEnquiry}><div className="form-title"><span>Membership enquiry</span><small>We will get back to you with live plans and prices.</small></div><label>Full name<input name="name" required placeholder="Your name" /></label><div className="form-row"><label>Mobile number<input name="phone" required placeholder="+91" /></label><label>Email <small>(optional)</small><input name="email" type="email" placeholder="you@example.com" /></label></div><label>Interested in<select name="plan" defaultValue="Monthly"><option>Monthly membership</option><option>Quarterly membership</option><option>Half-yearly membership</option><option>Annual membership</option><option>Personal training</option><option>Student membership</option><option>Just exploring</option></select></label><label>Message<textarea name="message" placeholder="Tell us what you are working toward" rows={4} /></label><label className="consent"><input type="checkbox" required /> <span>I agree to be contacted about my enquiry.</span></label><button className="button button--red" type="submit" disabled={enquiryStatus === "sending"}>{enquiryStatus === "sending" ? "Sending..." : "Send enquiry"} <ArrowUpRight size={17} /></button>{enquiryStatus === "sent" && <p className="success-message">Thanks — your enquiry is captured. The gym team can now follow up with the live menu.</p>}{enquiryStatus === "error" && <p className="error-message">We couldn't send your enquiry right now. Please try again in a moment.</p>}</form><div className="contact-aside"><div className="info-card"><MapPin size={20} /><div><span>Find us</span><p>1/376/55, Sai Ratna Arcade,<br />New Santoshnagar, Santosh Nagar,<br />Hyderabad, Telangana 500059</p><a href="https://maps.app.goo.gl/D2XMsUkEp1yGhn4m6" target="_blank" rel="noreferrer">Open in Google Maps <ArrowUpRight size={14} /></a></div></div><div className="info-card"><Clock3 size={20} /><div><span>Provisional hours</span><p>Monday – Saturday / 6 AM – 11 PM<br />Sunday / Confirm with management</p><strong className="status"><i /> {currentDay === 6 ? "Check before visiting" : "Hours currently provisional"}</strong></div></div><div className="qr-card"><div><span>Digital menu</span><h3>Scan to explore<br />our plans.</h3><p>QR-ready for reception and tables.</p></div><img src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(typeof window === "undefined" ? "https://igymholic.com/#plans" : `${window.location.origin}/#plans`)}`} alt="QR code for gym plans" /></div></div></div></section>

      <section className="section hours-section"><div className="wrap hours-layout"><div><p className="eyebrow">07 / Keep the rhythm</p><h2>Open when<br /><span>you are.</span></h2></div><div className="hours-list">{hours.map((row, index) => { const [day, time] = row.split("|"); return <div className={index === currentDay ? "hours-row hours-row--today" : "hours-row"} key={day}><span>{day}{index === currentDay && <em>Today</em>}</span><strong>{time}</strong></div>; })}</div></div></section>

      <section className="section review-form-section wrap" id="review-form"><div className="review-form-inner"><div><p className="eyebrow">Your experience</p><h2>Leave a<br /><span>mark.</span></h2><p>Tell the next person what the floor feels like. Your feedback is reviewed by the admin before publication.</p></div><form className="form-card form-card--small" onSubmit={submitReview}><label>Name<input name="name" required placeholder="Your name" /></label><label>Rating<select name="rating" defaultValue="5"><option value="5">5 / Excellent</option><option value="4">4 / Strong</option><option value="3">3 / Good</option><option value="2">2 / Needs work</option><option value="1">1 / Honest start</option></select></label><label>Feedback<textarea name="feedback" required rows={4} placeholder="What did you notice?" /></label><button className="button button--outline" type="submit" disabled={reviewStatus === "sending"}>{reviewStatus === "sending" ? "Submitting..." : "Submit for approval"} <ArrowUpRight size={17} /></button>{reviewStatus === "sent" && <p className="success-message">Received — your feedback is waiting for admin approval.</p>}{reviewStatus === "error" && <p className="error-message">We couldn't send your feedback right now. Please try again in a moment.</p>}</form></div></section>
    </main>

    <footer className="site-footer"><div className="wrap footer-top"><Wordmark /><p>BUILD YOUR BODY.<br />MASTER YOUR MIND.</p><div className="footer-links"><a href="#about">About</a><a href="#plans">Memberships</a><a href="#gallery">Gallery</a><a href="/admin">Admin</a></div><div className="socials"><a href="#contact" aria-label="Instagram"><Instagram size={18} /></a><a href="#contact" aria-label="WhatsApp"><MessageCircle size={18} /></a></div></div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} I GYMHOLIC 2.0</span><span>Privacy / Terms / Owner-managed content</span></div></footer>
    <button className="floating-whatsapp" onClick={() => openWhatsApp("Hello I GYMHOLIC 2.0, I am interested in joining your gym.")} aria-label="WhatsApp enquiry"><MessageCircle size={24} /></button>
    {lightbox && <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${lightbox.label} enlarged image`} onClick={() => setLightbox(null)}><button type="button" onClick={() => setLightbox(null)} aria-label="Close gallery"><X /></button><img src={lightbox.src} alt={lightbox.label} onClick={(event) => event.stopPropagation()} /><span>{lightbox.label}</span></div>}
  </div>;
}
