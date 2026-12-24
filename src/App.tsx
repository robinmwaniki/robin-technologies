import { useEffect, useState } from 'react';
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
  return <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 52 52"><path d="M5 5h23c12 0 19 7 19 17 0 8-5 14-13 16L48 52H35L10 25h17c6 0 9-2 9-6s-3-6-9-6H5V5Z" /><path d="M5 22v30h11V34l17 18h14L5 22Z" /></svg></span>;
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <div className="site-shell">\n      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="#top" onClick={closeMenu}>
          <BrandMark />
          <span className="brand-wordmark"><strong>ROBIN</strong><span>TECHNOLOGIES</span></span>
        </a>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav id="primary-navigation" className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          {navItems.map(([label, href]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
          <a className="nav-cta" href="#contact" onClick={closeMenu}>Let’s talk <ArrowUpRight size={15} /></a>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1}>\n        <span id="top" className="top-anchor" aria-hidden="true" />
        <section className="hero section-pad">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> INDEPENDENT TECHNOLOGY COMPANY</div>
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
            <div className="intro-text"><p>Robin Technologies is a multidisciplinary technology company focused on designing, building and improving digital solutions.</p><p>We work across software, infrastructure and innovation—bringing the right thinking and tools to each challenge, from the first conversation to the finished solution.</p><a className="text-link dark-link" href="#approach">Our approach <ArrowUpRight size={16} /></a></div>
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
          <div className="contact-content"><h2>Have a challenge<br />worth <em>solving?</em></h2><p>Tell us what you’re working on. Let’s explore what thoughtful technology can make possible.</p><a className="button button-light" href="mailto:robintechnologies254@gmail.com">Email Robin Technologies <ArrowUpRight size={17} /></a>
            <div className="contact-channels" aria-label="Direct contact channels">
              <a href="tel:+254110628542">Call +254 110 628 542</a>
              <a href="https://wa.me/254110628542" target="_blank" rel="noreferrer">Chat on WhatsApp</a>
            </div>
            <p className="contact-availability">Nairobi, Kenya · Remote worldwide · Available 24 hours</p></div>
          <div className="contact-bottom"><span>OPEN TO IDEAS, PARTNERSHIPS & OPPORTUNITIES</span><span>KENYA · WORKING EVERYWHERE</span></div>
        </section>
      </main>

      <footer className="site-footer"><a className="brand footer-brand" href="#top"><BrandMark /><span className="brand-wordmark"><strong>ROBIN</strong><span>TECHNOLOGIES</span></span></a><span>Technology. Thoughtfully engineered.</span><span>© {new Date().getFullYear()} Robin Technologies</span></footer>
    </div>
  );
}

export default App;
