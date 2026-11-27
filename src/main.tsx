import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import portrait from './assets/tanveer-portrait.webp';
import { Soundscape } from './sound';

const sections = [
  ['home', 'Home', '⌂'],
  ['about', 'About', '◎'],
  ['projects', 'Projects', '▦'],
  ['skills', 'Skills', '⌘'],
  ['creative', 'Creative', '◈'],
  ['contact', 'Contact', '↗']
] as const;

const projects = [
  {
    title: 'Attendance Monitoring System',
    type: 'Web',
    stack: 'React · TypeScript · Tailwind · Recharts',
    text: 'Role-based dashboards for students, faculty and admin workflows with analytics and attendance insights.'
  },
  {
    title: 'Student Management System',
    type: 'Desktop',
    stack: 'Python · Tkinter · MySQL',
    text: 'Academic records, reporting, validation and management tools built for real student workflows.'
  },
  {
    title: 'Face Recognition Attendance',
    type: 'AI',
    stack: 'Python · Computer Vision',
    text: 'An exploratory attendance system focused on face recognition, liveness ideas and automation.'
  },
  {
    title: 'Vector Force Telemedicine',
    type: 'Concept',
    stack: 'Healthcare · Web Platform',
    text: 'A multilingual telemedicine concept emphasizing accessibility, offline records and remote care.'
  },
  {
    title: 'Campus Location Finder',
    type: 'Web',
    stack: 'JavaScript · Tailwind',
    text: 'A smart campus finder with accessibility filters and intuitive route-style exploration.'
  },
  {
    title: 'E-commerce Website',
    type: 'Web',
    stack: 'PHP · MySQL',
    text: 'A storefront with product administration, order workflows and practical backend learning.'
  }
];

const skills = {
  'Languages': ['C', 'C++', 'Java', 'C#', 'Python', 'JavaScript', 'PHP'],
  'Web & App Development': ['HTML', 'CSS', 'React', 'Vite', 'Tailwind CSS', 'Flask'],
  'Databases & Systems': ['MySQL', 'Oracle SQL', 'Linux', 'Git', 'Docker'],
  'Creative & Professional': ['Photography', 'Graphic Design', 'Anchoring', 'Event Coordination']
};

const sound = new Soundscape();
const email = 'bhatttanveer516@gmail.com';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('home');
  const [light, setLight] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [soundNotice, setSoundNotice] = useState('');
  const [copyNotice, setCopyNotice] = useState('');
  const [expanded, setExpanded] = useState<string[]>(['Languages']);
  const [projectIndex, setProjectIndex] = useState(0);
  const projectRail = React.useRef<HTMLDivElement>(null);
  function moveProject(direction: number) {
    const rail = projectRail.current; if (!rail) return;
    const next = Math.max(0, Math.min(projects.length - 1, projectIndex + direction));
    const card = rail.children[next] as HTMLElement;
    rail.scrollTo({left: card.offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  function updateProject() {
    const rail = projectRail.current; if (!rail) return;
    const cards = Array.from(rail.children) as HTMLElement[];
    const index = cards.reduce((best, card, i) => Math.abs(card.offsetLeft - rail.scrollLeft) < Math.abs(cards[best].offsetLeft - rail.scrollLeft) ? i : best, 0);
    setProjectIndex(index);
  }

  useEffect(() => {
    try {
      setLight(localStorage.getItem('theme') === 'light');
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
  }, [light]);

  useEffect(() => {
    // Animate only on entry; never leave content hidden if observation fails.
    const targets = Array.from(document.querySelectorAll<HTMLElement>('main .reveal-up, main .reveal-fade'));
    const reveal = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        reveal?.unobserve(entry.target);
      }
    }, { threshold: 0, rootMargin: '0px 0px -12px 0px' }) : null;
    targets.forEach(el => reveal?.observe(el));
    // The contact section can be reached by an anchor or at the bottom of the page.
    const revealVisible = () => {
      for (const el of targets) {
        if (el.classList.contains('in-view')) continue;
        const rect = el.getBoundingClientRect();
        if (el.closest('.project-grid') && (rect.left >= window.innerWidth || rect.right <= 0)) continue;
        if (rect.top < window.innerHeight - 8 && rect.bottom > 0) {
          el.classList.add('in-view');
          reveal?.unobserve(el);
        }
      }
    };
    const blocks = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
    let frame = 0;
    const update = () => {
      frame = 0;
      revealVisible();
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
      const marker = window.innerHeight * .35;
      const current = bottom ? blocks.at(-1) : [...blocks].reverse().find(el => el.getBoundingClientRect().top <= marker) ?? blocks[0];
      if (current) setActive(current.id);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => { reveal?.disconnect(); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => {
    const clickHandler = (event: MouseEvent) => {
      const el = event.target instanceof Element ? event.target.closest('a,button') : null;
      if (!el || el.matches('[data-sound-toggle], :disabled')) return;
      sound.play(el.classList.contains('theme-toggle') ? 'theme' : el.closest('nav') ? 'nav' : 'click');
    };

    document.addEventListener('click', clickHandler, true);
    return () => document.removeEventListener('click', clickHandler, true);
  }, []);

  useEffect(() => {
    const keyHandler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', keyHandler);
    return () => window.removeEventListener('keydown', keyHandler);
  }, []);

  const toggleTheme = () => {
    const next = !light;
    setLight(next);
    try {
      localStorage.setItem('theme', next ? 'light' : 'dark');
    } catch {}
  };

  const toggleSound = async () => {
    if (soundOn) {
      sound.mute();
      setSoundOn(false);
      setSoundNotice('Sound disabled');
      return;
    }

    const ok = await sound.enable();
    setSoundOn(ok);
    setSoundNotice(ok ? 'Sound enabled' : 'Audio unavailable in this browser');
    if (ok) {
      sound.unmute();
      sound.play('on');
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopyNotice('Email copied to clipboard.');
      sound.play('success');
    } catch {
      setCopyNotice(`Copy manually: ${email}`);
    }
  };

  return (
    <>
      <div className="background" aria-hidden="true">
        <div className="mesh mesh-one" />
        <div className="mesh mesh-two" />
        <div className="mesh mesh-three" />
        <div className="spotlight spotlight-one" />
        <div className="spotlight spotlight-two" />
        <div className="grain" />
      </div>

      <a className="skip-link" href="#home">Skip to content</a>

      <header className="mobile-header">
        <a href="#home" className="brand mark-link">
          <span className="mark">TB</span>
          <span>Tanveer.</span>
        </a>
        <button className="mobile-toggle" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-controls="sidebar">
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </header>

      {menuOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}

      <aside className={menuOpen ? 'sidebar open' : 'sidebar'} id="sidebar">
        <a href="#home" className="brand desktop-brand">
          <span className="mark">TB</span>
          <div>
            <strong>Tanveer.</strong>
            <small>EDITORIAL PORTFOLIO</small>
          </div>
        </a>

        <div className="sidebar-portrait">
          <div>
            <b>Tanveer Bhatt</b>
            <span>BCA student · Developer · Photographer</span>
          </div>
        </div>

        <nav aria-label="Primary navigation">
          {sections.map(([id, label, icon]) => (
            <a
              key={id}
              href={`#${id}`}
              className={active === id ? 'active' : ''}
              aria-current={active === id ? 'location' : undefined}
              onClick={() => {
                setActive(id);
                setMenuOpen(false);
              }}
            >
              <span aria-hidden="true">{icon}</span>
              {label}
            </a>
          ))}
        </nav>

        <div className="sidebar-actions">
          <div className="availability"><i /> Open to collaborations</div>
          <button className="theme-toggle" onClick={toggleTheme}>{light ? '☾ Dark mode' : '☀ Light mode'}</button>
          <button data-sound-toggle className="sound-toggle" onClick={toggleSound} aria-pressed={soundOn}>
            <span>{soundOn ? '◖))' : '◖×'}</span>
            {soundOn ? 'Sound on' : 'Enable sound'}
            <i className={soundOn ? 'led on' : 'led'} />
          </button>
          <span className="sr-only" role="status">{soundNotice}</span>
          <a href="https://github.com/tanveer41" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </div>
      </aside>

      <nav className="mobile-dock" aria-label="Quick navigation">
        {sections.filter(([id]) => ['home','about','projects','contact'].includes(id)).map(([id,label,icon]) => <a key={id} href={`#${id}`} className={active===id?'active':''} aria-current={active===id?'location':undefined} onClick={()=>{setActive(id);setMenuOpen(false)}}><span aria-hidden="true">{icon}</span><small>{label}</small></a>)}
        <button data-sound-toggle onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn?'Mute audio':'Enable audio'}><span aria-hidden="true">{soundOn?'♫':'♪'}</span><small>{soundOn?'Sound on':'Sound off'}</small></button>
      </nav>
      <main>
        <section id="home" className="hero">
          <div className="hero-copy reveal-fade">
            <span className="eyebrow">CHANDIGARH, INDIA / DEVELOPER & CREATIVE</span>
            <h1>
              Building software.
              <br />
              Framing stories.
              <br />
              <em>Creating with purpose.</em>
            </h1>
            <p>
              I am <strong>Tanveer Bhatt</strong> — a BCA student, developer and creative storyteller exploring modern web experiences,
              software fundamentals, event culture and visual identity through technology.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#projects">Explore work</a>
              <a className="btn btn-secondary" href="#contact">Contact me</a>
            </div>
            <div className="hero-meta">
              <div><strong>2027</strong><span>Expected graduation</span></div>
              <div><strong>6</strong><span>Featured projects</span></div>
              <div><strong>SeenByVeer</strong><span>Creative identity</span></div>
            </div>
          </div>

          <div className="hero-visual reveal-up">
            <div className="visual-card">
              <div className="visual-topbar">
                <i /><i /><i />
                <span>PROFILE / FEATURED PORTRAIT</span>
              </div>
              <div className="portrait-shell">
                <img src={portrait} alt="Black and white portrait of Tanveer Bhatt" width={1122} height={1402} fetchPriority="high" />
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="about-grid">
          <div className="section-heading reveal-fade">
            <span>01 / ABOUT</span>
            <h2>Personal brand meets technical growth.</h2>
          </div>
          <article className="panel wide reveal-up">
            <span className="tag">PROFILE</span>
            <h3>More than a portfolio — a direction.</h3>
            <p>
              I am pursuing a Bachelor of Computer Applications at Sri Guru Gobind Singh College, Chandigarh. My interests span
              web development, programming, operating systems, databases and user-facing digital experiences. Alongside technology,
              I enjoy photography, graphic design, volunteering and live-event coordination.
            </p>
          </article>
          <article className="panel reveal-up">
            <span className="tag">ACADEMICS</span>
            <h3>BCA / 2024–2027</h3>
            <p>Building strong foundations in software, databases, computer science concepts and practical development.</p>
          </article>
          <article className="panel reveal-up">
            <span className="tag">IDENTITY</span>
            <h3>Developer × Creative</h3>
            <p>Clean interfaces, thoughtful storytelling and premium presentation are central to how I like to build.</p>
          </article>
          <article className="panel wide reveal-up">
            <div>
              <span className="tag">CURRENT FOCUS</span>
              <h3>Sharpening both fundamentals and aesthetics.</h3>
              <p>
                I am currently focused on data structures, object-oriented programming, databases, frontend experiences and a more
                polished professional identity for future internships, collaborations and postgraduate goals.
              </p>
            </div>
          </article>
        </section>

        <section id="projects">
          <div className="section-heading reveal-fade">
            <span>02 / PROJECTS</span>
            <h2>Selected work and explorations.</h2>
          </div>
          <div className="mobile-project-controls"><span>Swipe to explore · {projectIndex+1} / {projects.length}</span><div><button aria-label="Previous project" disabled={projectIndex===0} onClick={()=>moveProject(-1)}>←</button><button aria-label="Next project" disabled={projectIndex===projects.length-1} onClick={()=>moveProject(1)}>→</button></div></div>
          <div className="project-grid" ref={projectRail} onScroll={updateProject} tabIndex={0} aria-label="Selected projects">
            {projects.map((project, index) => (
              <article className="project-card reveal-up" key={project.title}>
                <div className={`project-art variant-${(index % 3) + 1}`}>
                  <div className="project-window">
                    <div className="window-bar"><i /><i /><i /></div>
                    <div className="window-lines"><span /><span /><span /><span /></div>
                  </div>
                  <strong>{String(index + 1).padStart(2, '0')}</strong>
                </div>
                <div className="project-body">
                  <span className="tag">{project.stack}</span>
                  <h3>{project.title}</h3>
                  <p>{project.text}</p>
                  <small>{project.type}</small>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="skills">
          <div className="section-heading reveal-fade">
            <span>03 / SKILLS</span>
            <h2>My toolkit.</h2>
          </div>
          <div className="skills-grid">
            {Object.entries(skills).map(([group, items]) => (
              <article className="panel reveal-up" key={group}>
                <h3 className="desktop-skill-title">{group}</h3>
                <button className="mobile-skill-toggle" aria-expanded={expanded.includes(group)} aria-controls={`skill-${Object.keys(skills).indexOf(group)}`} onClick={()=>setExpanded(prev=>prev.includes(group)?prev.filter(x=>x!==group):[...prev,group])}><span>{group}</span><span aria-hidden="true">{expanded.includes(group)?'−':'+'}</span></button>
                <div id={`skill-${Object.keys(skills).indexOf(group)}`} className={`chips ${expanded.includes(group)?'expanded':''}`}>
                  {items.map((item) => <span className="chip" key={item}>{item}</span>)}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="creative" className="creative-wrap">
          <div className="section-heading reveal-fade">
            <span>04 / CREATIVE SIDE</span>
            <h2>SeenByVeer & beyond.</h2>
          </div>
          <div className="creative-grid">
            <article className="panel reveal-up">
              <span className="tag">PHOTOGRAPHY</span>
              <h3>SeenByVeer</h3>
              <p>
                I use photography as a way to notice atmosphere, detail and emotion. That same sense of framing influences how I design digital experiences.
              </p>
            </article>
            <article className="panel reveal-up">
              <span className="tag">EVENTS</span>
              <h3>Live interaction</h3>
              <p>
                Event volunteering, promotion, anchoring and public coordination have strengthened my communication, presence and teamwork.
              </p>
            </article>
            <article className="panel reveal-up quote-panel">
              <p>“Technology through a creative lens.”</p>
              <span>Personal creative direction</span>
            </article>
          </div>
        </section>

        <section id="contact" className="contact-block">
          <div className="section-heading reveal-fade">
            <span>05 / CONTACT</span>
            <h2>Let’s build something meaningful.</h2>
          </div>
          <div className="contact-card reveal-up">
            <p>
              Whether it is a collaboration, internship opportunity, creative project or portfolio feedback, I would love to connect.
            </p>
            <div className="contact-actions">
              <a className="btn btn-primary" href={`mailto:${email}`}>Email me</a>
              <button className="btn btn-secondary" onClick={copyEmail}>Copy email</button>
            </div>
            <p className="contact-meta">GitHub: <a href="https://github.com/tanveer41" target="_blank" rel="noopener noreferrer">tanveer41</a></p>
            <p className="notice" role="status">{copyNotice}</p>
          </div>
        </section>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
