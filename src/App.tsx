import { useEffect, useRef, useState } from 'react';
import ContactForm from './ContactForm';
import { ArrowDown, ArrowUpRight, Menu, X, Code2, BrainCircuit, ShieldCheck, Cloud, Lightbulb, Smartphone, Workflow, MonitorCog } from 'lucide-react';

const services = [
  { number: '01', title: 'Software engineering', description: 'Reliable web platforms, enterprise software and tailored applications engineered around real business needs.', icon: Code2 },
  { number: '02', title: 'Artificial intelligence', description: 'Practical AI and machine-learning capabilities that help teams work smarter and make better decisions.', icon: BrainCircuit },
  { number: '03', title: 'Cybersecurity', description: 'Security-minded architecture, assessments and safeguards that help protect digital operations.', icon: ShieldCheck },
  { number: '04', title: 'Cloud & infrastructure', description: 'Scalable cloud foundations, deployment workflows and infrastructure built for resilience.', icon: Cloud },
  { number: '05', title: 'IT consulting', description: 'Clear technical direction to help organisations choose, modernise and get more from technology.', icon: MonitorCog },
  { number: '06', title: 'Web & mobile applications', description: 'Accessible, responsive digital experiences designed around the people who use them.', icon: Smartphone },
  { number: '07', title: 'Digital products & innovation', description: 'From early concepts to usable products, we turn promising ideas into focused digital experiences.', icon: Lightbulb },
  { number: '08', title: 'Business automation', description: 'Connected workflows and intelligent automation that reduce repetitive work and friction.', icon: Workflow },
];

const navItems = [['About', '#about'], ['Services', '#services'], ['Projects', '#projects'], ['Careers', '#careers'], ['Approach', '#approach'], ['Contact', '#contact']];

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><img src="/robin-mark.svg" alt="" /></span>;
}

function NotFound() {
  return (
    <main className="not-found-page" id="main-content">
      <a className="not-found-brand" href="/" aria-label="Robin Technologies home">
        <img src="/robin-technologies-logo.webp" alt="Robin Technologies" />
      </a>
      <div className="not-found-content">
        <p className="not-found-code">ERROR 404 <span aria-hidden="true">/</span> PAGE NOT FOUND</p>
        <h1>This page doesn’t exist.</h1>
        <p>The link may be incorrect, or the page may have moved. You can return to the homepage and continue exploring Robin Technologies.</p>
        <div className="not-found-actions">
          <a className="button button-copper" href="/">Back to homepage <ArrowUpRight size={17} /></a>
          <div className="not-found-help">
            <p>Need help finding something?</p>
            <a href="mailto:robintechnologies254@gmail.com?subject=Website%20enquiry">Send us a message <ArrowUpRight size={15} /></a>
            <span>or <a href="https://wa.me/254110628542" target="_blank" rel="noreferrer">chat with us on WhatsApp</a></span>
          </div>
        </div>
      </div>
      <span className="not-found-footer">ROBIN TECHNOLOGIES · TECHNOLOGY. THOUGHTFULLY ENGINEERED.</span>
    </main>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  if (window.location.pathname !== '/' && window.location.pathname !== '') {
    return <NotFound />;
  }

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="#top" onClick={closeMenu}>
          <img className="brand-logo" src="/robin-technologies-logo.webp" alt="Robin Technologies" />
        </a>
        <button ref={menuToggleRef} className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav id="primary-navigation" className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          {navItems.map(([label, href]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
          <a className="nav-cta" href="#contact" onClick={closeMenu}>Let’s talk <ArrowUpRight size={15} /></a>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1}>
        <span id="top" className="top-anchor" aria-hidden="true" />
        <section className="hero section-pad">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> INDEPENDENT TECHNOLOGY BUSINESS</div>
            <h1>Ideas into <span>impact.</span><br />Technology with purpose.</h1>
            <p className="hero-lede">We bring engineering, creativity and emerging technology together to solve meaningful problems and move businesses forward.</p>
            <div className="hero-actions">
              <a className="button button-copper" href="#contact">Start a conversation <ArrowUpRight size={17} /></a>
              <a className="text-link" href="#services">Explore what we do <ArrowDown size={16} /></a>
            </div>
            <div className="hero-footnote"><span className="status-dot" /> BUILT FOR WHAT’S NEXT <span className="footnote-divider">/</span> ROOTED IN REAL-WORLD NEEDS</div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-grid" />
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-core"><BrandMark /><span>RT</span></div>
            <div className="art-caption"><span>01 / 08</span><span>ENGINEERED TO EVOLVE</span></div>
            <div className="art-vertical">ROBIN TECHNOLOGIES · DIGITAL FUTURES ·</div>
          </div>
          <a className="scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></a>
        </section>

        <section className="intro section-pad" id="about">
          <div className="section-kicker">01 — WHO WE ARE</div>
          <div className="intro-content">
            <h2>Technology should make<br /><em>progress possible.</em></h2>
            <div className="intro-text"><p>Robin Technologies is an independent technology business operating under its owner's own name in Kenya. It focuses on designing, building and improving digital solutions.</p><p>The business works across software, infrastructure and innovation—bringing the right thinking and tools to each challenge, from the first conversation to the finished solution.</p><a className="text-link dark-link" href="#approach">Our approach <ArrowUpRight size={16} /></a></div>
          </div>
        </section>

        <section className="services section-pad" id="services">
          <div className="services-heading"><div><div className="section-kicker">02 — WHAT WE DO</div><h2>One partner.<br /><em>Many possibilities.</em></h2></div><p>Technology is connected. Our capabilities are too. Explore the disciplines we bring together to help turn complex challenges into clear opportunities.</p></div>
          <div className="service-grid">{services.map(({ number, title, description, icon: Icon }) => <article className="service-card" key={number}><div className="service-card-top"><span>{number}</span><Icon size={23} strokeWidth={1.5} /></div><h3>{title}</h3><p>{description}</p><a href="#contact" aria-label={'Enquire about ' + title}><ArrowUpRight size={18} /></a></article>)}</div>
        </section>

        <section className="projects section-pad" id="projects">
          <div className="section-kicker">03 — SELECTED WORK</div>
          <div className="projects-heading">
            <h2>Work that moves<br /><em>ideas forward.</em></h2>
            <p>We are building a portfolio of thoughtful digital solutions. This space will feature selected projects, the challenges behind them and the outcomes they create.</p>
          </div>
          <div className="projects-empty">
            <span className="projects-index">PORTFOLIO / IN PROGRESS</span>
            <div><h3>Our work is taking shape.</h3><p>Project stories will appear here as they are approved for publication. We believe in sharing real work and verified outcomes—not made-up case studies.</p></div>
            <a className="text-link dark-link" href="#contact">Discuss a project <ArrowUpRight size={16} /></a>
          </div>
        </section>

        <section className="careers section-pad" id="careers">
          <div className="section-kicker">04 — CAREERS & OPPORTUNITIES</div>
          <div className="careers-layout">
            <div><h2>Build what<br /><em>comes next.</em></h2><p>We are interested in connecting with curious, thoughtful people who care about solving meaningful problems through technology.</p></div>
            <div className="careers-note"><span>OPEN INVITATION</span><h3>No advertised vacancies at the moment.</h3><p>Although there are no active roles listed right now, you can introduce yourself and tell us where your skills and interests meet the work we do. We will only follow up when there is a relevant opportunity.</p><a className="button button-copper" href="#contact">Introduce yourself <ArrowUpRight size={17} /></a></div>
          </div>
        </section>

        <section className="approach section-pad" id="approach">
          <div className="section-kicker">05 — HOW WE THINK</div>
          <div className="approach-layout"><h2>Good technology<br />starts with <em>good questions.</em></h2><div className="approach-detail"><p className="approach-lede">We begin by understanding the challenge—not by assuming the solution.</p><div className="principles"><div><span>01</span><strong>Understand first</strong><p>Listen closely, define the problem and align on what success means.</p></div><div><span>02</span><strong>Engineer with intent</strong><p>Choose the right tools and build for usability, security and maintainability.</p></div><div><span>03</span><strong>Keep improving</strong><p>Measure what matters, learn from use and make the solution better over time.</p></div></div></div></div>
        </section>

        <section className="contact section-pad" id="contact">
          <div className="contact-orb" />
          <div className="section-kicker">06 — START SOMETHING</div>
          <div className="contact-content"><h2>Have a challenge<br />worth <em>solving?</em></h2><p>Tell us what you’re working on. Let’s explore what thoughtful technology can make possible.</p>
            <ContactForm />
            <div className="contact-channels" aria-label="Direct contact channels">
              <a href="mailto:robintechnologies254@gmail.com">Email Robin Technologies</a>
              <a href="tel:+254110628542">Call +254 110 628 542</a>
              <a href="https://wa.me/254110628542" target="_blank" rel="noreferrer">Chat on WhatsApp</a>
            </div>
            <p className="contact-availability">Nairobi, Kenya · Remote worldwide · Available 24 hours</p></div>
          <div className="contact-bottom"><span>OPEN TO IDEAS, PARTNERSHIPS & OPPORTUNITIES</span><span>KENYA · WORKING EVERYWHERE</span></div>
        </section>
        <section className="legal-section section-pad" id="privacy">
          <div className="section-kicker">PRIVACY NOTICE</div>
          <div className="legal-content">
            <h2>How enquiries are handled.</h2>
            <p className="legal-updated">Last updated: 25 December 2026</p>
            <h3>Who operates this website</h3>
            <p>Robin Technologies is the business name used by its owner for an independently operated technology business in Kenya. Robin Technologies is not a separately registered company and operates under its owner's own name. For privacy questions, contact <a href="mailto:robintechnologies254@gmail.com">robintechnologies254@gmail.com</a>.</p>
            <h3>Information you provide</h3>
            <p>If you use the contact form, the information requested is your name, email address, enquiry subject and message. These fields are required to submit an enquiry and are provided voluntarily. If you do not provide them, the form cannot be submitted and the business may not be able to respond. The form also contains a hidden anti-spam field, which should be left empty. The contact service also receives your connecting IP address for its rate-limit protection. Please do not include passwords, payment-card details, identity-document numbers or other sensitive information in an enquiry.</p>
            <h3>Why the information is used</h3>
            <p>Enquiry information is used to read and respond to your message, discuss a requested service or opportunity, and maintain the correspondence needed to follow up. It is not collected for advertising or sold to data brokers.</p>
            <h3>Email service provider</h3>
            <p>When the contact service is configured, the website sends your name, email address, enquiry subject and message to the business email address through the Resend email service. Resend also handles an optional acknowledgement email to the sender. The website is hosted by Vercel, and the contact endpoint uses Cloudflare; these providers may process technical request information needed to operate and protect their services. Cloudflare receives the connecting IP address and request metadata for the rate-limit check. Resend receives the enquiry details needed to deliver the owner notification and, where enabled, the acknowledgement. Provider infrastructure may process data outside Kenya. The owner must verify the providers’ current international-transfer safeguards and contractual terms before enabling the live contact service; this notice does not claim that verification has already been completed.</p>
            <h3>Retention and security</h3>
            <p>Contact enquiries are retained for up to 12 months from receipt, then deleted from the business-controlled mailbox and systems where reasonably practicable. A message may be kept longer where it relates to an ongoing business relationship, a dispute, or a legal or record-keeping obligation. Resend and other email infrastructure providers may retain limited message or delivery data under their own operational and deletion policies. When configured, the contact endpoint applies an origin allow-list, server-side field validation, a request-size limit and IP-based rate limiting; provider credentials are held as server-side Worker secrets rather than exposed in the website code. Requests to the contact endpoint use HTTPS. These measures reduce risk but cannot guarantee complete security.</p>
            <h3>Security and technical data</h3>
            <p>The contact service uses the connecting IP address as the key for a Cloudflare rate-limit check, configured for five requests per 60 seconds, to help reduce repeated abusive submissions. Cloudflare processes the IP address and request metadata to operate this protection. Rate-limit decisions are approximate and the counters are managed by Cloudflare. This technical processing is separate from the enquiry details retained by the business.</p>
            <h3>Cookies and analytics</h3>
            <p>This website does not currently intentionally set advertising or analytics cookies and does not include an analytics tracker. Vercel, Cloudflare and other infrastructure providers may process standard technical request information to operate, deliver and protect the service.</p>
            <h3>Your data protection rights</h3>
            <p>Under section 26 of Kenya’s Data Protection Act, 2019, you have the right to be informed about how your personal data is used, to access personal data held about you, to object to all or part of its processing, to request correction of false or misleading data, and to request deletion of false or misleading data. These rights may be exercised by you or, where the law permits, by an authorised representative.</p>
            <h3>How to make a request</h3>
            <p>Contact <a href="mailto:robintechnologies254@gmail.com">robintechnologies254@gmail.com</a> to ask about personal information you submitted or to exercise a data-protection right. Please describe your request clearly so it can be reviewed. Requests will be handled subject to applicable Kenyan data-protection law and any lawful record-keeping requirements.</p>
            <h3>Changes</h3>
            <p>This notice may be updated if the website begins using additional services, analytics, cookies or other data-processing activities. The version and date shown here should be checked before submitting an enquiry.</p>
          </div>
        </section>
        <section className="legal-section legal-terms section-pad" id="terms">
          <div className="section-kicker">WEBSITE TERMS</div>
          <div className="legal-content">
            <h2>Using this website.</h2>
            <p className="legal-updated">Last updated: 24 December 2026</p>
            <h3>About the information</h3>
            <p>This website provides general information about Robin Technologies and its areas of interest. Descriptions of services are informational and do not create a commitment to provide a particular service, delivery date, price or outcome.</p>
            <h3>Enquiries and engagements</h3>
            <p>Submitting the contact form does not create a client, employment, partnership or other contractual relationship. Any engagement must be agreed separately in writing, including its scope, fees, responsibilities, timelines and applicable terms.</p>
            <h3>Acceptable use</h3>
            <p>You must not misuse the website, attempt unauthorised access, interfere with its operation, submit malicious content or use the contact form to send unlawful, abusive or misleading material.</p>
            <h3>Intellectual property</h3>
            <p>Unless otherwise stated, website text, design and brand materials are presented by Robin Technologies. You may view and share links to the website for personal or informational purposes, but may not reproduce substantial content or brand materials for commercial use without prior permission.</p>
            <h3>External services and availability</h3>
            <p>The website may link to third-party services. Those services are governed by their own terms and privacy notices. The website is provided on an availability basis; uninterrupted access, error-free operation or suitability for a particular purpose is not guaranteed.</p>
            <h3>Liability and applicable law</h3>
            <p>Nothing in these terms excludes liability that cannot lawfully be excluded. These terms are intended to be interpreted consistently with applicable laws of Kenya. If a provision is unenforceable, the remaining provisions continue to apply to the extent permitted by law.</p>
            <h3>Contact</h3>
            <p>Questions about these terms can be sent to <a href="mailto:robintechnologies254@gmail.com">robintechnologies254@gmail.com</a>.</p>
            <p className="legal-disclaimer">These are plain-language website notices, not a substitute for review by a Kenyan privacy or legal professional. Confirm the actual retention practice and provider configuration before enabling the live contact service.</p>
          </div>
        </section>
      </main>

      <footer className="site-footer"><a className="brand footer-brand" href="#top"><img className="brand-logo" src="/robin-technologies-logo.webp" alt="Robin Technologies" /></a><span>Technology. Thoughtfully engineered.</span><nav className="footer-legal" aria-label="Legal"><a href="#privacy">Privacy</a><a href="#terms">Terms</a></nav><span>© {new Date().getFullYear()} Robin Technologies</span></footer>
    </div>
  );
}

export default App;
