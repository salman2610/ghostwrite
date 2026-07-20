'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TERMINAL_LINES = [
  { text: '$ redscribe scan --target acme-corp.com', color: '#8a8a8a' },
  { text: '  parsing nmap.xml ................ 14 hosts', color: '#5a5a5a' },
  { text: '  parsing burp_export.xml ......... 6 issues', color: '#5a5a5a' },
  { text: '  ai enrichment .................... running', color: '#5a5a5a' },
  { text: '  CRIT  SQL Injection — login form', color: '#c8505f' },
  { text: '  HIGH  Broken JWT validation', color: '#c9a227' },
  { text: '  MED   Reflected XSS — /search', color: '#8fa7ae' },
  { text: '  report compiled → acme_vapt.pdf', color: '#7fae8f' },
  { text: '  elapsed 41s', color: '#5a5a5a' },
];

const TABS = [
  {
    key: 'findings',
    label: 'Findings',
    tag: 'EXHIBIT A · RS-2026-0614-F03',
    body: (
      <>
        <div className="tabmock-title">SQL Injection — Login Form</div>
        <div className="tabmock-row"><span>Severity</span><b style={{ color: '#B23A48' }}>Critical · CVSS 9.8</b></div>
        <div className="tabmock-row"><span>CWE</span><b>CWE-89</b></div>
        <div className="tabmock-row"><span>Affected</span><b>app.acme-corp.com/login</b></div>
        <div className="tabmock-desc">The username parameter accepts unsanitized input, allowing an attacker to alter the underlying SQL query and bypass authentication entirely.</div>
      </>
    ),
  },
  {
    key: 'evidence',
    label: 'Evidence',
    tag: 'EXHIBIT B · RS-2026-0614-EVD',
    body: (
      <>
        <div className="tabmock-title">Attached Evidence (3)</div>
        <div className="tabmock-evrow">📷 &nbsp;login_form_payload.png</div>
        <div className="tabmock-evrow">📄 &nbsp;burp_request_raw.txt</div>
        <div className="tabmock-evrow">🎥 &nbsp;exploit_walkthrough.mp4</div>
        <div className="tabmock-desc">Every finding carries its own proof — screenshots, raw requests, and walkthroughs live with the vulnerability, not scattered across a desktop folder.</div>
      </>
    ),
  },
  {
    key: 'chains',
    label: 'Attack Chains',
    tag: 'EXHIBIT C · RS-2026-0614-AC1',
    body: (
      <>
        <div className="tabmock-chain">
          {['Weak password policy', 'Admin panel access', 'IDOR in user API', 'PII exposure'].map((s, i) => (
            <div key={s} className="chain-step">
              <span className="chain-n">{i + 1}</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
        <div className="tabmock-desc">Show the client how small issues chain into real business risk — not just an isolated list of CVSS scores.</div>
      </>
    ),
  },
  {
    key: 'export',
    label: 'Export',
    tag: 'EXHIBIT D · RS-2026-0614-OUT',
    body: (
      <>
        <div className="tabmock-title">acme_corp_vapt_2026.pdf</div>
        <div className="tabmock-row"><span>Pages</span><b>14</b></div>
        <div className="tabmock-row"><span>Format</span><b>PDF · DOCX</b></div>
        <div className="tabmock-row"><span>Share link</span><b style={{ color: '#7fae8f' }}>Generated</b></div>
        <div className="tabmock-desc">One click builds a cover page, risk overview, and structured findings — ready to send, no formatting required.</div>
      </>
    ),
  },
];

const EVIDENCE_BOARD = [
  {
    exhibit: 'A', id: 'RS-2026-0614-F01', sev: 'critical', title: 'SQL Injection in login form', cvss: '9.8', cwe: 'CWE-89',
    payload: `username=' OR '1'='1' --`,
    ai: 'The login endpoint concatenates the username parameter directly into a SQL WHERE clause. This payload short-circuits the condition, returning the first row of the users table regardless of the password supplied.',
  },
  {
    exhibit: 'B', id: 'RS-2026-0614-F02', sev: 'high', title: 'Open Port: 3306/tcp (MySQL) on router.local', cvss: '9.8', cwe: '—',
    payload: `nmap -sV router.local -p 3306 → open, mysql 5.7`,
    ai: 'A MySQL instance is directly reachable from outside the trusted network segment. Combined with weak or default credentials, this exposes the entire database layer to external attackers.',
  },
  {
    exhibit: 'C', id: 'RS-2026-0614-F03', sev: 'medium', title: 'Open Port: 22/tcp (SSH) on router.local', cvss: '6.4', cwe: '—',
    payload: `nmap -sV router.local -p 22 → open, OpenSSH 7.4`,
    ai: 'SSH is exposed on the router itself. If password authentication is enabled, this is a viable target for credential stuffing or brute-force attempts.',
  },
];

const MARQUEE_A = ['RAW SCANS', '→', 'AI ENRICHED', '→', 'CLIENT-READY', '→', 'PDF / DOCX', '→'];
const MARQUEE_B = ['NMAP', '·', 'BURP SUITE', '·', 'NESSUS', '·', 'OWASP ZAP', '·', 'NUCLEI', '·', 'METASPLOIT', '·'];

export default function LandingPage() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [declassified, setDeclassified] = useState(false);
  const [todayStr, setTodayStr] = useState('');
  const [activeTab, setActiveTab] = useState('findings');
  const [activeExhibit, setActiveExhibit] = useState<string | null>(null);

  const termRef = useRef<HTMLDivElement>(null);
  const fileCardRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const marqueeARef = useRef<HTMLDivElement>(null);
  const marqueeBRef = useRef<HTMLDivElement>(null);
  const marqueeHoverA = useRef(false);
  const marqueeHoverB = useRef(false);
  const reducedMotion = useRef(false);

  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const t = setTimeout(() => setDeclassified(true), 650);
    setTodayStr(new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase());
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(t);
    };
  }, []);

  // Lenis inertia scrolling wired into GSAP ticker, plus scroll-velocity-reactive marquee
  useEffect(() => {
    if (reducedMotion.current) return;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let lastScrollY = window.scrollY;
    let velA = 0.45; // idle baseline speed (px/frame), track A drifts left
    let velB = -0.35; // track B drifts right
    let posA = 0;
    let posB = 0;

    lenis.on('scroll', () => {
      ScrollTrigger.update();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      if (progressRef.current) progressRef.current.style.width = `${pct}%`;

      const delta = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      // Scrolling down speeds up A leftward and B rightward; scrolling up can reverse them
      velA = gsap.utils.clamp(-4, 4, 0.45 - delta * 0.18);
      velB = gsap.utils.clamp(-4, 4, -0.35 - delta * 0.18);
    });

    let rafId = requestAnimationFrame(function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    });

    gsap.ticker.lagSmoothing(0);
    const tickerFn = () => {
      // decay back toward idle baseline each frame
      velA += (0.45 - velA) * 0.04;
      velB += (-0.35 - velB) * 0.04;
      if (!marqueeHoverA.current) posA += velA;
      if (!marqueeHoverB.current) posB += velB;
      if (marqueeARef.current) {
        const w = marqueeARef.current.scrollWidth / 2;
        if (posA <= -w) posA += w;
        if (posA > 0) posA -= w;
        marqueeARef.current.style.transform = `translateX(${posA}px)`;
      }
      if (marqueeBRef.current) {
        const w = marqueeBRef.current.scrollWidth / 2;
        if (posB <= -w) posB += w;
        if (posB > 0) posB -= w;
        marqueeBRef.current.style.transform = `translateX(${posB}px)`;
      }
    };
    gsap.ticker.add(tickerFn);

    return () => {
      cancelAnimationFrame(rafId);
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, []);

  // Custom cursor
  useEffect(() => {
    if (reducedMotion.current || !window.matchMedia('(hover: hover)').matches) return;
    const dot = cursorDotRef.current;
    const ring = cursorRingRef.current;
    if (!dot || !ring) return;
    const move = (e: MouseEvent) => {
      gsap.set(dot, { x: e.clientX, y: e.clientY });
      gsap.to(ring, { x: e.clientX, y: e.clientY, duration: 0.5, ease: 'power3.out' });
    };
    const enter = () => ring.classList.add('cursor-hover');
    const leave = () => ring.classList.remove('cursor-hover');
    window.addEventListener('mousemove', move);
    const hoverEls = document.querySelectorAll('[data-cursor-hover]');
    hoverEls.forEach(el => {
      el.addEventListener('mouseenter', enter);
      el.addEventListener('mouseleave', leave);
    });
    return () => {
      window.removeEventListener('mousemove', move);
      hoverEls.forEach(el => {
        el.removeEventListener('mouseenter', enter);
        el.removeEventListener('mouseleave', leave);
      });
    };
  }, [activeTab]);

  // Magnetic buttons
  useEffect(() => {
    if (reducedMotion.current || !window.matchMedia('(hover: hover)').matches) return;
    const magnets = document.querySelectorAll<HTMLElement>('[data-magnetic]');
    const cleanups: (() => void)[] = [];
    magnets.forEach(el => {
      const move = (e: MouseEvent) => {
        const r = el.getBoundingClientRect();
        const relX = e.clientX - (r.left + r.width / 2);
        const relY = e.clientY - (r.top + r.height / 2);
        gsap.to(el, { x: relX * 0.3, y: relY * 0.45, duration: 0.4, ease: 'power2.out' });
      };
      const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('mousemove', move);
      el.addEventListener('mouseleave', leave);
      cleanups.push(() => {
        el.removeEventListener('mousemove', move);
        el.removeEventListener('mouseleave', leave);
      });
    });
    return () => cleanups.forEach(fn => fn());
  }, []);

  // Kinetic hero headline
  useGSAP(() => {
    if (!heroTitleRef.current) return;
    const words = heroTitleRef.current.querySelectorAll('.word-inner');
    if (reducedMotion.current) {
      gsap.set(words, { y: 0, skewY: 0, opacity: 1 });
      return;
    }
    gsap.fromTo(
      words,
      { y: '110%', skewY: 7, opacity: 0 },
      { y: '0%', skewY: 0, opacity: 1, duration: 1.15, stagger: 0.05, ease: 'power4.out', delay: 0.15 }
    );
  }, []);

  // Classification stamps punch in after the headline finishes revealing
  useGSAP(() => {
    if (reducedMotion.current) {
      gsap.set('.stamp-mark', { opacity: 0.85, scale: 1, rotate: -12 });
      gsap.set('.confidential-stamp', { opacity: 0.9, scale: 1, rotate: -7 });
      return;
    }
    gsap.fromTo(
      '.stamp-mark',
      { opacity: 0, scale: 1.6, rotate: -12 },
      { opacity: 0.85, scale: 1, rotate: -12, duration: 0.5, ease: 'power2.out', delay: 1.3 }
    );
    gsap.fromTo(
      '.confidential-stamp',
      { opacity: 0, scale: 1.6, rotate: -7 },
      { opacity: 0.9, scale: 1, rotate: -7, duration: 0.5, ease: 'power2.out', delay: 1.5 }
    );
  }, []);

  // Hero zoom-out scrub as you scroll past it — headline scales down and tightens
  useGSAP(() => {
    if (reducedMotion.current || !heroTitleRef.current) return;
    gsap.to(heroTitleRef.current, {
      scale: 0.82,
      letterSpacing: '-1px',
      transformOrigin: 'left top',
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.5,
      },
    });
  }, []);

  // Count-up stats on reveal
  useGSAP(() => {
    const cells = gsap.utils.toArray<HTMLElement>('.stat-v');
    cells.forEach((el) => {
      const raw = el.textContent || '';
      const match = raw.match(/(\d+)(.*)/);
      if (!match) return;
      const target = parseInt(match[1], 10);
      const suffix = match[2] || '';
      if (reducedMotion.current) return;
      const obj = { val: 0 };
      el.textContent = `0${suffix}`;
      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            val: target,
            duration: 1.3,
            ease: 'power2.out',
            onUpdate: () => { el.textContent = `${Math.floor(obj.val)}${suffix}`; },
          });
        },
      });
    });
  }, []);
  useGSAP(() => {
    const els = gsap.utils.toArray<HTMLElement>('[data-reveal]');
    els.forEach((el) => {
      const delay = parseFloat(el.dataset.delay || '0');
      if (reducedMotion.current) {
        gsap.set(el, { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        el,
        { opacity: 0, y: 56 },
        {
          opacity: 1, y: 0, duration: 0.95, delay, ease: 'power4.out',
          scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
        }
      );
    });
  }, []);

  // Evidence board thread lines draw in as the section reveals
  useGSAP(() => {
    if (reducedMotion.current) return;
    const paths = gsap.utils.toArray<SVGPathElement>('.thread-path');
    paths.forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(p, {
        strokeDashoffset: 0,
        duration: 1,
        ease: 'power2.inOut',
        scrollTrigger: { trigger: '.board-wrap', start: 'top 75%' },
      });
    });
  }, []);

  // Pinned scrub transformation
  useGSAP(() => {
    if (reducedMotion.current || !termRef.current) return;
    const lineEls = gsap.utils.toArray<HTMLElement>('.term-line');
    const cleanEl = document.querySelector('.split-pane.clean');
    gsap.set(lineEls, { opacity: 0, x: -8 });
    gsap.set(cleanEl, { opacity: 0.15 });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: termRef.current,
        start: 'top top+=90',
        end: '+=140%',
        scrub: 0.8,
        pin: true,
        anticipatePin: 1,
      },
    });
    lineEls.forEach((el, i) => {
      tl.to(el, { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' }, i * 0.35);
    });
    tl.to(cleanEl, { opacity: 1, duration: 0.6, ease: 'power2.out' }, lineEls.length * 0.35 * 0.6);
    tl.fromTo('.clean-finding', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.15, ease: 'power2.out' }, '<');
  }, []);

  // Tilt-card cursor tracking
  useEffect(() => {
    if (reducedMotion.current || !window.matchMedia('(hover: hover)').matches) return;
    const cards = document.querySelectorAll<HTMLElement>('.tilt-card');
    const handlers: { el: HTMLElement; move: (e: MouseEvent) => void; leave: () => void }[] = [];
    cards.forEach((el) => {
      const move = (e: MouseEvent) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', `${(py - 0.5) * -14}deg`);
        el.style.setProperty('--ry', `${(px - 0.5) * 16}deg`);
        el.style.setProperty('--mx', `${px * 100}%`);
        el.style.setProperty('--my', `${py * 100}%`);
        el.style.setProperty('--glow', '1');
      };
      const leave = () => {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--glow', '0');
      };
      el.addEventListener('mousemove', move);
      el.addEventListener('mouseleave', leave);
      handlers.push({ el, move, leave });
    });
    return () => handlers.forEach(({ el, move, leave }) => {
      el.removeEventListener('mousemove', move);
      el.removeEventListener('mouseleave', leave);
    });
  }, [activeTab]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap');
        *,*::before,*::after{margin:0;padding:0;box-sizing:border-box;}
        html{scroll-behavior:smooth;}
        body{background:#141212;color:#F2EFE9;font-family:'Inter',sans-serif;overflow-x:hidden;}
        @media (hover:hover){ body, a, button{ cursor:none; } }
        a:focus-visible, button:focus-visible{outline:2px solid #B23A48;outline-offset:3px;border-radius:2px;}
        .board-card:focus-visible{outline:2px solid #B23A48;outline-offset:-2px;}

        .paper-grain{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.5;background-image:radial-gradient(rgba(255,255,255,0.025) 1px, transparent 1px);background-size:3px 3px;}
        .vign{position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(ellipse 90% 60% at 50% 0%, rgba(178,58,72,0.06) 0%, transparent 55%);}

        .spine{position:fixed;top:0;left:0;width:32px;height:100vh;background:#0F0D0D;border-right:1px solid rgba(242,239,233,0.1);display:flex;align-items:flex-end;justify-content:center;padding-bottom:40px;z-index:150;}
        .spine span{writing-mode:vertical-rl;font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:3px;color:rgba(242,239,233,0.28);text-transform:uppercase;}

        .cursor-dot{position:fixed;top:0;left:0;width:6px;height:6px;background:#B23A48;border-radius:50%;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);mix-blend-mode:difference;}
        .cursor-ring{position:fixed;top:0;left:0;width:38px;height:38px;border:1px solid rgba(178,58,72,0.5);border-radius:50%;pointer-events:none;z-index:9998;transform:translate(-50%,-50%);transition:width .3s,height .3s,border-color .3s,background .3s;}
        .cursor-ring.cursor-hover{width:70px;height:70px;background:rgba(178,58,72,0.1);border-color:#B23A48;}
        @media (hover:none){.cursor-dot,.cursor-ring{display:none;}}

        .progress-bar{position:fixed;top:0;left:0;height:2px;width:0%;background:#B23A48;z-index:300;box-shadow:0 0 8px rgba(178,58,72,0.8);}

        [data-reveal]{opacity:0;}
        .word-mask{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.06em;}
        .word-inner{display:inline-block;will-change:transform;}

        /* NAV — folder tabs */
        .nav{position:fixed;top:0;left:0;right:0;z-index:200;padding:22px 64px;display:flex;align-items:center;justify-content:space-between;transition:all .4s cubic-bezier(.16,1,.3,1);}
        .nav.scrolled{background:rgba(20,18,18,0.9);backdrop-filter:blur(16px);border-bottom:1px solid rgba(255,255,255,0.06);padding:14px 64px;}
        .nav-logo img{height:52px;cursor:pointer;transition:height .4s cubic-bezier(.16,1,.3,1);}
        .nav.scrolled .nav-logo img{height:38px;}
        .nav-tabs{display:flex;align-items:flex-end;gap:4px;}
        .nav-tab{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:rgba(242,239,233,0.58);text-decoration:none;letter-spacing:1.5px;text-transform:uppercase;padding:9px 18px;background:rgba(242,239,233,0.03);border:1px solid rgba(242,239,233,0.08);border-bottom:none;border-radius:5px 5px 0 0;transition:color .25s,background .25s;}
        .nav-tab:hover{color:#F2EFE9;background:rgba(242,239,233,0.06);}
        .nav-right{display:flex;align-items:center;gap:22px;}
        .nav-case{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#C9A227;letter-spacing:1.5px;display:flex;align-items:center;gap:7px;}
        .nav-case::before{content:'';width:6px;height:6px;border-radius:50%;background:#C9A227;box-shadow:0 0 8px #C9A227;}
        .nav-cta{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#F2EFE9;background:none;border:none;cursor:pointer;display:flex;align-items:center;gap:6px;}
        @media (max-width:1100px){ .nav-tabs{display:none;} }

        /* HERO */
        .hero{position:relative;z-index:1;padding:150px 64px 80px;display:flex;flex-direction:column;gap:56px;}
        .hero-eyebrow{font-family:'JetBrains Mono',monospace;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#B23A48;}
        .hero-title{font-family:'Fraunces',serif;font-weight:600;font-size:clamp(38px,6.2vw,104px);line-height:1.04;letter-spacing:-1px;margin:22px 0 40px;max-width:1100px;}
        .hero-title .accent{color:#B23A48;}

        .hero-credibility{display:flex;flex-wrap:wrap;align-items:center;gap:18px;margin-top:8px;}
        .cred-label{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:rgba(242,239,233,0.4);padding-right:14px;border-right:1px solid rgba(255,255,255,0.15);}
        .cred-item{font-family:'JetBrains Mono',monospace;font-size:12px;color:rgba(242,239,233,0.65);letter-spacing:0.3px;}

        .dashboard-preview{position:relative;}
        .dash-window{background:#0c0a0a;border:1px solid rgba(255,255,255,0.12);border-radius:6px;overflow:hidden;box-shadow:0 40px 100px rgba(0,0,0,0.5);}
        .dash-bar{display:flex;align-items:center;gap:8px;padding:12px 16px;background:#141212;border-bottom:1px solid rgba(255,255,255,0.08);}
        .dash-dot{width:10px;height:10px;border-radius:50%;display:inline-block;}
        .dash-url{flex:1;text-align:center;font-family:'JetBrains Mono',monospace;font-size:11px;color:rgba(242,239,233,0.35);}
        .dash-shot{display:block;width:100%;height:auto;}
        .dash-caption{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:rgba(242,239,233,0.3);letter-spacing:1px;text-transform:uppercase;margin-top:14px;text-align:center;}
        .hero-bottom-row{display:grid;grid-template-columns:1fr 1fr auto;gap:40px;align-items:end;border-top:1px solid rgba(255,255,255,0.1);padding-top:28px;}
        .hero-sub{font-size:15px;line-height:1.7;color:rgba(242,239,233,0.55);max-width:380px;}
        .hero-actions{display:flex;gap:14px;}
        .btn-primary{font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;letter-spacing:1px;background:#B23A48;color:#F2EFE9;border:none;padding:15px 26px;cursor:pointer;}
        .btn-primary:hover{background:#c94f5e;}
        .btn-ghost{font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:600;background:transparent;color:rgba(242,239,233,0.6);border:1px solid rgba(255,255,255,0.18);padding:15px 22px;cursor:pointer;}
        .btn-ghost:hover{border-color:#fff;color:#fff;}
        .hero-index{font-family:'JetBrains Mono',monospace;font-size:64px;font-weight:800;color:rgba(201,162,39,0.1);line-height:1;}

        /* Classification stamp */
        .stamp-mark{position:absolute;top:-28px;left:-24px;width:120px;height:120px;border:2.5px solid #B23A48;border-radius:50%;display:flex;align-items:center;justify-content:center;transform:rotate(-12deg);z-index:6;pointer-events:none;background:#141212;}
        .stamp-mark::before{content:'';position:absolute;inset:7px;border:1px solid #B23A48;border-radius:50%;}
        .stamp-mark-text{font-family:'JetBrains Mono',monospace;font-weight:600;font-size:10.5px;letter-spacing:1.5px;color:#B23A48;text-align:center;line-height:1.5;}

        .confidential-stamp{position:absolute;top:200px;right:280px;width:310px;transform:rotate(-7deg);z-index:4;pointer-events:none;opacity:0.92;filter:drop-shadow(0 8px 20px rgba(0,0,0,0.35));}
        .confidential-stamp svg{display:block;width:100%;height:auto;overflow:visible;}
        @media (max-width:1650px){ .confidential-stamp{right:170px;width:275px;top:218px;} }
        @media (max-width:1400px){ .confidential-stamp{right:90px;width:240px;top:232px;} }
        @media (max-width:1250px){
          .confidential-stamp{position:static;width:220px;margin:28px auto 8px;}
        }
        @media (max-width:640px){
          .confidential-stamp{width:170px;}
        }

        /* Floating file card */
        .file-card-wrap{position:absolute;right:-24px;top:-38px;z-index:5;}
        .file-card{background:#f2ede3;color:#1a1a1a;border-radius:3px;padding:30px 30px 26px;box-shadow:0 30px 80px rgba(0,0,0,0.55);position:relative;transform:rotate(1.2deg);font-family:'JetBrains Mono',monospace;width:340px;}
        .file-card::before{content:'';position:absolute;top:14px;right:14px;width:64px;height:64px;border:2px solid #B23A48;border-radius:50%;transform:rotate(-18deg);opacity:.9;}
        .file-stamp{position:absolute;top:34px;right:22px;font-size:9px;font-weight:800;color:#B23A48;letter-spacing:1.5px;transform:rotate(-18deg);width:44px;text-align:center;line-height:1.15;}
        .file-head{font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#8a8578;margin-bottom:14px;display:flex;justify-content:space-between;}
        .file-title{font-size:17px;font-weight:700;margin-bottom:16px;color:#161512;}
        .redact-line{height:13px;background:#1a1a1a;border-radius:1px;margin-bottom:9px;transition:width 1.1s cubic-bezier(.65,0,.35,1),opacity .6s ease .5s;}
        .redact-line.on{width:100% !important;}
        .file-line{font-size:12.5px;line-height:1.6;color:#3a382f;position:relative;height:0;overflow:hidden;transition:height .7s cubic-bezier(.16,1,.3,1) .35s, opacity .5s ease .35s;opacity:0;}
        .file-line.on{opacity:1;}
        .file-foot{display:flex;gap:10px;margin-top:18px;padding-top:16px;border-top:1px dashed #cfc8b8;}
        .file-tag{font-size:9px;letter-spacing:1px;text-transform:uppercase;color:#6b6656;background:rgba(0,0,0,0.05);padding:4px 9px;border-radius:3px;}
        .file-badge{position:absolute;bottom:-14px;left:26px;background:#B23A48;color:#F2EFE9;font-size:10px;font-weight:800;letter-spacing:1px;padding:6px 14px;text-transform:uppercase;box-shadow:0 8px 20px rgba(178,58,72,0.4);}

        /* Tilt / glow */
        .tilt-card{--rx:0deg;--ry:0deg;--mx:50%;--my:50%;--glow:0;transform:perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .25s cubic-bezier(.16,1,.3,1);will-change:transform;}
        .tilt-card::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(circle at var(--mx) var(--my), rgba(178,58,72,0.16), transparent 60%);opacity:var(--glow);transition:opacity .3s ease;}
        .file-card.tilt-card{transform:rotate(1.2deg) perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));}
        @media (max-width:1100px){ .tilt-card{transform:none !important;} .tilt-card::after{display:none;} }

        /* MARQUEE */
        .marquee-band{position:relative;z-index:1;overflow:hidden;border-top:1px solid rgba(255,255,255,0.1);border-bottom:1px solid rgba(255,255,255,0.1);padding:22px 0 22px 32px;white-space:nowrap;}
        .marquee-track{display:inline-flex;gap:28px;will-change:transform;}
        .marquee-item{font-family:'JetBrains Mono',monospace;font-size:15px;letter-spacing:2px;color:rgba(242,239,233,0.35);text-transform:uppercase;}
        .marquee-item.accent{color:#C9A227;}

        /* SECTION SYSTEM */
        .sec{position:relative;z-index:1;padding:110px 64px;max-width:1440px;margin:0 auto;}
        .sec-head{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;margin-bottom:60px;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:28px;}
        .sec-num{font-family:'JetBrains Mono',monospace;font-size:13px;color:#C9A227;letter-spacing:3px;}
        .sec-h{font-family:'Fraunces',serif;font-weight:600;font-size:clamp(28px,3.6vw,52px);letter-spacing:-1px;line-height:1.05;max-width:680px;}

        .perforation{position:relative;border-top:1px dashed rgba(242,239,233,0.15);}
        .perforation::before{content:'✂ FOLD ALONG PERFORATION';position:absolute;top:-8px;left:64px;font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:2px;color:rgba(242,239,233,0.25);background:#141212;padding:0 10px;}

        /* Split transformation */
        .split-grid{display:grid;grid-template-columns:1fr 1fr;border:1px solid rgba(255,255,255,0.1);}
        .split-pane{padding:36px;min-height:420px;}
        .split-pane.raw{background:#0c0a0a;border-right:1px solid rgba(255,255,255,0.1);}
        .split-pane.clean{background:#f2ede3;color:#1a1a1a;}
        .pane-label{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:2px;text-transform:uppercase;margin-bottom:20px;}
        .split-pane.raw .pane-label{color:rgba(255,255,255,0.3);}
        .split-pane.clean .pane-label{color:#8a8578;}
        .term-line{font-family:'JetBrains Mono',monospace;font-size:13px;line-height:2;opacity:0;}
        .clean-cover{font-size:20px;font-weight:700;margin-bottom:6px;}
        .clean-client{font-size:12px;color:#6b6656;margin-bottom:22px;}
        .clean-stats{display:flex;gap:26px;margin-bottom:24px;}
        .clean-stat b{display:block;font-size:24px;font-weight:800;}
        .clean-stat span{font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:#8a8578;}
        .clean-finding{border:1px solid #d8d1c0;border-radius:4px;padding:12px 14px;margin-bottom:8px;font-size:12px;}
        .clean-finding b{display:block;font-size:12.5px;margin-bottom:2px;}

        /* Evidence board */
        .board-wrap{position:relative;}
        .board-threads{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;}
        .thread-path{fill:none;stroke:#B23A48;stroke-width:1;opacity:.35;}
        .board-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;position:relative;z-index:1;}
        .board-card{background:#1c1a19;border:1px solid rgba(242,239,233,0.1);border-radius:4px;padding:24px;position:relative;font-family:inherit;color:inherit;text-align:left;cursor:pointer;width:100%;}
        .board-card.open{border-color:rgba(178,58,72,0.5);background:#211c1c;}
        .board-card::before{content:'';position:absolute;top:-6px;left:26px;width:12px;height:12px;border-radius:50%;background:#C9A227;box-shadow:0 2px 4px rgba(0,0,0,0.4);}
        .board-expand-hint{margin-top:14px;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:1px;color:#B23A48;}
        .board-detail{margin-top:20px;background:#161413;border:1px solid rgba(178,58,72,0.3);border-radius:4px;padding:26px 28px;display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:32px;position:relative;z-index:1;}
        .board-detail-label{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:rgba(242,239,233,0.4);margin-bottom:10px;}
        .board-detail-code{font-family:'JetBrains Mono',monospace;font-size:12.5px;color:#e0a3ab;background:rgba(178,58,72,0.08);padding:10px 12px;border-radius:3px;word-break:break-all;}
        .board-detail-tags{display:flex;gap:8px;flex-wrap:wrap;}
        .board-detail-tags .file-tag{background:rgba(255,255,255,0.06);color:rgba(242,239,233,0.7);}
        .board-detail-text{font-size:13.5px;line-height:1.7;color:rgba(242,239,233,0.7);}

        .board-proof{margin-top:56px;border-top:1px dashed rgba(242,239,233,0.15);padding-top:36px;}
        .board-proof-label{font-family:'JetBrains Mono',monospace;font-size:10.5px;letter-spacing:2px;text-transform:uppercase;color:#5C7C8A;margin-bottom:18px;}
        .board-proof-shot{width:100%;height:auto;border-radius:5px;border:1px solid rgba(255,255,255,0.1);box-shadow:0 30px 70px rgba(0,0,0,0.4);}
        .board-exhibit{font-family:'JetBrains Mono',monospace;font-size:10px;color:rgba(242,239,233,0.35);letter-spacing:1px;margin-bottom:12px;}
        .board-sev{display:inline-block;font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:1px;text-transform:uppercase;padding:4px 9px;border-radius:2px;margin-bottom:14px;}
        .board-sev.critical{background:rgba(178,58,72,0.15);color:#e0a3ab;}
        .board-sev.high{background:rgba(201,162,39,0.15);color:#e3cb85;}
        .board-sev.medium{background:rgba(92,124,138,0.15);color:#a9c2ca;}
        .board-title{font-size:16px;font-weight:600;margin-bottom:12px;}
        .board-meta{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:rgba(242,239,233,0.55);display:flex;gap:12px;}

        /* Tabs */
        .tab-row{display:flex;gap:2px;}
        .tab-btn{font-family:'JetBrains Mono',monospace;font-size:12px;letter-spacing:1px;padding:14px 28px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-bottom:none;color:rgba(242,239,233,0.4);cursor:pointer;transition:all .25s;}
        .tab-btn.active{background:#f2ede3;color:#0a0a0a;border-color:#f2ede3;}
        .tab-panel{background:#f2ede3;color:#1a1a1a;padding:40px;min-height:260px;border:1px solid rgba(255,255,255,0.08);position:relative;overflow:hidden;}

        .format-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;align-items:start;}
        .format-label{font-family:'JetBrains Mono',monospace;font-size:10.5px;letter-spacing:2px;text-transform:uppercase;color:rgba(242,239,233,0.45);margin-bottom:14px;}
        .format-card{border-radius:5px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);height:230px;}

        .format-pdf{background:#f2ede3;color:#1a1a1a;padding:22px;}
        .format-pdf-head{font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:1px;color:#8a8578;margin-bottom:12px;}
        .format-pdf-title{font-size:15px;font-weight:700;margin-bottom:12px;}
        .format-pdf-row{display:flex;justify-content:space-between;font-size:11.5px;padding:6px 0;border-bottom:1px solid #e2dbc9;}
        .format-pdf-row span{color:#8a8578;}
        .format-pdf-desc{font-size:11.5px;line-height:1.6;color:#4a4638;margin-top:12px;}

        .format-docx{background:#1a2744;padding:0;}
        .format-docx-head{background:#16213a;color:#e8edf5;font-size:12px;font-weight:600;padding:14px 18px;display:flex;align-items:center;gap:10px;border-bottom:1px solid rgba(255,255,255,0.08);}
        .format-docx-icon{background:#2b579a;color:#fff;font-size:10px;font-weight:800;width:20px;height:20px;border-radius:3px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
        .format-docx-body{padding:20px 18px;}
        .format-docx-line{height:9px;background:rgba(232,237,245,0.18);border-radius:2px;margin-bottom:12px;}
        .format-docx-badge{display:inline-block;background:rgba(178,58,72,0.25);color:#f0b4bd;font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:1px;text-transform:uppercase;padding:4px 10px;border-radius:2px;margin-bottom:12px;}

        .format-share{background:#0c0a0a;border:1px solid rgba(255,255,255,0.1);}
        .format-share-bar{display:flex;align-items:center;gap:8px;padding:12px 16px;background:#141212;border-bottom:1px solid rgba(255,255,255,0.08);font-family:'JetBrains Mono',monospace;font-size:10px;color:rgba(242,239,233,0.4);}
        .format-share-dot{width:8px;height:8px;border-radius:50%;background:#7fae8f;flex-shrink:0;}
        .format-share-body{padding:26px 20px;}
        .format-share-badge{display:inline-block;font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:1px;text-transform:uppercase;color:#e0a3ab;background:rgba(178,58,72,0.15);padding:4px 10px;border-radius:2px;margin-bottom:14px;}
        .format-share-title{font-size:15px;font-weight:600;margin-bottom:8px;}
        .format-share-hint{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:rgba(242,239,233,0.35);}
        .tabmock-title{font-family:'JetBrains Mono',monospace;font-size:17px;font-weight:700;margin-bottom:16px;}
        .tabmock-row{display:flex;justify-content:space-between;font-size:13px;padding:8px 0;border-bottom:1px solid #e2dbc9;max-width:460px;}
        .tabmock-row span{color:#8a8578;}
        .tabmock-desc{font-size:13.5px;line-height:1.7;color:#4a4638;margin-top:18px;max-width:520px;}
        .tabmock-evrow{font-size:13px;padding:9px 0;border-bottom:1px solid #e2dbc9;max-width:400px;}
        .tabmock-chain{display:flex;flex-direction:column;gap:10px;max-width:420px;}
        .chain-step{display:flex;align-items:center;gap:12px;font-size:13px;background:rgba(0,0,0,0.04);padding:10px 14px;border-radius:4px;}
        .chain-n{width:22px;height:22px;border-radius:50%;background:#C9A227;color:#1a1a1a;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;}

        /* Flow */
        .flow-row{display:grid;grid-template-columns:repeat(3,1fr);gap:0;}
        .flow-item{border-left:1px solid rgba(255,255,255,0.1);padding:0 32px;}
        .flow-item:first-child{border-left:none;padding-left:0;}
        .flow-n{font-family:'JetBrains Mono',monospace;font-weight:800;font-size:48px;color:rgba(201,162,39,0.9);line-height:1;margin-bottom:20px;}

        .pipeline{display:flex;align-items:stretch;flex-wrap:wrap;gap:0;margin-bottom:70px;}
        .pipeline-item-wrap{display:flex;align-items:center;}
        .pipeline-step{width:148px;padding:22px 14px;text-align:center;}
        .pipeline-n{font-family:'JetBrains Mono',monospace;font-size:11px;color:#C9A227;letter-spacing:1px;margin-bottom:10px;}
        .pipeline-t{font-size:14px;font-weight:600;margin-bottom:6px;}
        .pipeline-d{font-size:11px;color:rgba(242,239,233,0.58);line-height:1.5;}
        .pipeline-arrow{color:#B23A48;font-size:16px;flex-shrink:0;opacity:0.6;}

        .ai-explainer{border-top:1px dashed rgba(242,239,233,0.15);padding-top:40px;}
        .ai-explainer-label{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:2px;color:#5C7C8A;text-transform:uppercase;margin-bottom:24px;}
        .ai-explainer-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px 40px;}
        .ai-explainer-item{display:flex;gap:12px;font-size:14px;color:rgba(242,239,233,0.75);line-height:1.5;}
        .ai-explainer-item span{color:#7fae8f;flex-shrink:0;}

        .compare-table{border:1px solid rgba(255,255,255,0.1);}
        .compare-row{display:grid;grid-template-columns:1fr 1fr;}
        .compare-row:not(:last-child){border-bottom:1px solid rgba(255,255,255,0.08);}
        .compare-head{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:rgba(242,239,233,0.4);background:rgba(255,255,255,0.02);}
        .compare-head div{padding:16px 28px;}
        .compare-old, .compare-new{padding:20px 28px;font-size:14px;}
        .compare-old{color:rgba(242,239,233,0.55);border-right:1px solid rgba(255,255,255,0.08);}
        .compare-new{color:#F2EFE9;position:relative;}
        .compare-new::before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:#B23A48;}

        .team-grid{display:grid;grid-template-columns:1fr 1fr;gap:36px;align-items:start;}
        .team-shot-label{font-family:'JetBrains Mono',monospace;font-size:10.5px;letter-spacing:2px;text-transform:uppercase;color:rgba(242,239,233,0.5);margin-bottom:14px;}

        .invite-mock{background:#0c0a0a;border:1px solid rgba(255,255,255,0.12);border-radius:6px;padding:24px;box-shadow:0 30px 70px rgba(0,0,0,0.4);}
        .invite-mock-head{display:flex;justify-content:space-between;align-items:baseline;font-size:14px;font-weight:600;margin-bottom:20px;}
        .invite-mock-count{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:rgba(242,239,233,0.35);font-weight:400;}
        .invite-mock-controls{display:flex;gap:10px;align-items:flex-end;margin-bottom:20px;flex-wrap:wrap;}
        .invite-mock-field{display:flex;flex-direction:column;gap:6px;}
        .invite-mock-field span{font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:1px;text-transform:uppercase;color:rgba(242,239,233,0.35);}
        .invite-mock-select{background:#141212;border:1px solid rgba(255,255,255,0.12);border-radius:4px;padding:9px 14px;font-size:12.5px;min-width:90px;}
        .invite-mock-btn{background:#B23A48;color:#F2EFE9;font-size:12px;font-weight:700;padding:11px 16px;border-radius:4px;white-space:nowrap;}
        .invite-mock-row{display:flex;align-items:center;gap:14px;padding:14px 0;border-top:1px solid rgba(255,255,255,0.08);flex-wrap:wrap;}
        .invite-mock-role{font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:1px;padding:4px 9px;border-radius:3px;flex-shrink:0;}
        .invite-mock-role.tester{background:rgba(124,58,237,0.15);color:#c4a8f5;}
        .invite-mock-role.viewer{background:rgba(92,124,138,0.18);color:#a9c2ca;}
        .invite-mock-token{font-family:'JetBrains Mono',monospace;font-size:11.5px;color:rgba(242,239,233,0.5);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:180px;}
        .invite-mock-status{font-family:'JetBrains Mono',monospace;font-size:10.5px;flex-shrink:0;}
        .invite-mock-status.ok{color:#7fae8f;}
        .invite-mock-status.expired{color:rgba(242,239,233,0.35);}
        .flow-t{font-size:20px;font-weight:700;margin-bottom:12px;}
        .flow-d{font-size:13.5px;color:rgba(242,239,233,0.5);line-height:1.7;}

        /* Stats */
        .stats-row{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid rgba(255,255,255,0.1);}
        .stat{padding:36px 24px 0 0;border-right:1px solid rgba(255,255,255,0.1);}
        .stat:last-child{border-right:none;}
        .stat-v{font-weight:900;font-size:38px;color:#B23A48;letter-spacing:-1px;}
        .stat-l{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:rgba(242,239,233,0.55);margin-top:8px;}

        /* CTA */
        .cta{position:relative;z-index:1;text-align:center;padding:150px 24px;border-top:1px solid rgba(255,255,255,0.1);}
        .cta-tag{font-family:'JetBrains Mono',monospace;font-size:11px;color:#C9A227;letter-spacing:3px;text-transform:uppercase;margin-bottom:24px;}
        .cta-h{font-family:'Fraunces',serif;font-weight:600;font-size:clamp(32px,5.6vw,72px);letter-spacing:-1.5px;line-height:1;margin-bottom:24px;}
        .cta-sub{font-size:14px;color:rgba(242,239,233,0.5);margin-bottom:40px;font-family:'JetBrains Mono',monospace;}

        .footer{position:relative;z-index:1;padding:0 64px 40px;display:flex;flex-direction:column;border-top:1px solid rgba(255,255,255,0.08);}
        .footer-sig-logo{display:block;align-self:flex-start;height:clamp(70px,14vw,200px);width:auto;margin:50px 0 30px;cursor:pointer;opacity:0.5;filter:grayscale(0.3);transition:opacity .3s ease;}
        .footer-sig-logo:hover{opacity:0.75;}
        .footer-bottom{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;padding-top:24px;border-top:1px dashed rgba(242,239,233,0.1);}
        .footer-logo-small{height:26px;cursor:pointer;}
        .footer-t{font-family:'JetBrains Mono',monospace;font-size:11px;color:rgba(242,239,233,0.35);}

        .demo-ov{position:fixed;inset:0;background:rgba(0,0,0,0.75);backdrop-filter:blur(6px);z-index:500;display:flex;align-items:center;justify-content:center;padding:24px;}
        .demo-modal{background:#f2ede3;color:#1a1a1a;width:100%;max-width:640px;max-height:82vh;overflow-y:auto;border-radius:6px;box-shadow:0 40px 100px rgba(0,0,0,0.6);}
        .demo-bar{display:flex;align-items:center;gap:8px;padding:14px 18px;background:#e6dfcd;border-bottom:1px solid #d8d1c0;}
        .demo-dot{width:11px;height:11px;border-radius:50%;flex-shrink:0;}
        .demo-url{flex:1;text-align:center;font-family:'JetBrains Mono',monospace;font-size:11px;color:#6b6656;}
        .demo-body{padding:30px;}
        .demo-open-tab{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#B23A48;text-decoration:none;white-space:nowrap;flex-shrink:0;}
        .demo-open-tab:hover{text-decoration:underline;}
        .demo-modal-pdf{max-width:900px;max-height:88vh;display:flex;flex-direction:column;}
        .demo-pdf-frame{width:100%;height:78vh;border:none;display:block;background:#e6dfcd;}

        @media (max-width:1100px){
          .file-card-wrap{position:static;margin:20px auto 0;width:fit-content;}
          .stamp-mark{display:none;}
          .hero{padding-bottom:0;}
          .hero-bottom-row{grid-template-columns:1fr;gap:24px;}
          .hero-index{display:none;}
          .dash-shot{width:100%;}
          .split-grid{grid-template-columns:1fr;}
          .split-pane.raw{border-right:none;border-bottom:1px solid rgba(255,255,255,0.1);}
          .flow-row{grid-template-columns:1fr;gap:30px;}
          .flow-item{border-left:none;padding-left:0;border-top:1px solid rgba(255,255,255,0.1);padding-top:24px;}
          .flow-item:first-child{border-top:none;padding-top:0;}
          .pipeline{flex-direction:column;align-items:stretch;}
          .pipeline-item-wrap{flex-direction:column;align-items:stretch;}
          .pipeline-step{width:auto;text-align:left;padding:16px 0;}
          .pipeline-arrow{display:none;}
          .ai-explainer-grid{grid-template-columns:1fr;}
          .compare-row{grid-template-columns:1fr;}
          .team-grid{grid-template-columns:1fr;}
          .format-grid{grid-template-columns:1fr;}
          .footer-sig-logo{height:20vw;margin:36px 0 20px;}
          .footer{padding:0 20px 30px;}
          .compare-old{border-right:none;border-bottom:1px solid rgba(255,255,255,0.08);}
          .stats-row{grid-template-columns:repeat(2,1fr);}
          .board-cards{grid-template-columns:1fr;}
          .board-detail{grid-template-columns:1fr;}
          .tab-row{flex-wrap:wrap;}
          .nav{padding:16px 20px;}
          .hero{padding:120px 20px 40px;}
          .sec{padding:70px 20px;}
        }
        @media (prefers-reduced-motion: reduce){
          .tilt-card{transform:none !important;}
          .tilt-card::after{display:none;}
        }
      `}</style>

      <div className="spine"><span>RedScribe / Case Management System / Rev. 4</span></div>
      <div className="paper-grain" />
      <div className="vign" />
      <div className="progress-bar" ref={progressRef} />
      <div className="cursor-ring" ref={cursorRingRef} />
      <div className="cursor-dot" ref={cursorDotRef} />

      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <img src="/logo.png" alt="RedScribe" />
        </div>
        <div className="nav-tabs">
          <a className="nav-tab" href="#workflow">01 · Workflow</a>
          <a className="nav-tab" href="#board">02 · Findings</a>
          <a className="nav-tab" href="#features">03 · Case File</a>
          <a className="nav-tab" href="#tools">04 · Integrations</a>
        </div>
        <div className="nav-right">
          <div className="nav-case">Case RS-2026-0614</div>
          <button className="nav-cta" data-magnetic data-cursor-hover onClick={() => router.push('/login')}>Sign In →</button>
        </div>
      </nav>

      <section className="hero">
        <div>
          <div className="hero-eyebrow">// penetration test reporting, declassified</div>
          <h1 className="hero-title" ref={heroTitleRef}>
            <span className="word-mask"><span className="word-inner">Turn raw scans</span></span><br/>
            <span className="accent"><span className="word-mask"><span className="word-inner">into client-ready reports</span></span></span><br/>
            <span className="word-mask"><span className="word-inner">in minutes.</span></span>
          </h1>
          <div className="hero-credibility" data-reveal data-delay="0.15">
            <span className="cred-label">Supports</span>
            {['Burp Suite', 'Nmap', 'Nessus', 'OWASP ZAP', 'Nuclei', 'Metasploit'].map(t => (
              <span key={t} className="cred-item">✓ {t}</span>
            ))}
          </div>
        </div>

        <div className="confidential-stamp">
          <svg viewBox="0 0 320 190" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="stampBorderGrunge" x="-20%" y="-20%" width="140%" height="140%">
                <feTurbulence type="fractalNoise" baseFrequency="0.02 0.09" numOctaves="3" seed="7" result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
              </filter>
              <filter id="stampTextGrunge" x="-20%" y="-20%" width="140%" height="140%">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n2" />
                <feColorMatrix in="n2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 8 -4" result="speck" />
                <feComposite in="SourceGraphic" in2="speck" operator="out" />
              </filter>
            </defs>
            <g filter="url(#stampBorderGrunge)">
              <rect x="6" y="6" width="308" height="178" fill="none" stroke="#B23A48" strokeWidth="5" />
              <rect x="15" y="15" width="290" height="160" fill="none" stroke="#B23A48" strokeWidth="1.5" />
            </g>
            <g filter="url(#stampTextGrunge)" fill="#B23A48" fontFamily="'JetBrains Mono', monospace" fontWeight="800" textAnchor="middle">
              <text x="160" y="80" fontSize="30" letterSpacing="1.5">CONFIDENTIAL</text>
              <text x="160" y="118" fontSize="24" letterSpacing="5">REPORT</text>
              <text x="160" y="150" fontSize="12" letterSpacing="3">{todayStr}</text>
              <line x1="60" y1="130" x2="260" y2="130" stroke="#B23A48" strokeWidth="1" />
            </g>
          </svg>
        </div>

        <div className="dashboard-preview" data-reveal data-delay="0.2">
          <div className="stamp-mark">
            <div className="stamp-mark-text">CLASSIFIED<br/>NO. 0614</div>
          </div>

          <div className="dash-window">
            <div className="dash-bar">
              <span className="dash-dot" style={{ background: '#B23A48' }} />
              <span className="dash-dot" style={{ background: '#C9A227' }} />
              <span className="dash-dot" style={{ background: '#5C7C8A' }} />
              <span className="dash-url">app.redscribe.dev/projects/application-pentest</span>
            </div>
            <img className="dash-shot" src="/screenshots/dashboard-preview.png" alt="RedScribe project dashboard — engagement details, AI enrich, export and share actions" />
          </div>
          <div className="dash-caption">Live preview — your actual case dashboard</div>

          <div className="file-card-wrap">
            <div className="file-card tilt-card" data-cursor-hover ref={fileCardRef}>
              <div className="file-stamp">DECLASS-<br/>IFIED</div>
              <div className="file-head"><span>Finding 03</span><span>Critical</span></div>
              <div className="file-title">SQL Injection — Login Form</div>
              <div className={`redact-line ${declassified ? 'on' : ''}`} style={{ width: declassified ? '100%' : '92%' }} />
              <div className={`file-line ${declassified ? 'on' : ''}`} style={{ height: declassified ? '18px' : 0 }}>
                The username parameter accepts unsanitized input,
              </div>
              <div className={`redact-line ${declassified ? 'on' : ''}`} style={{ width: declassified ? '100%' : '78%', transitionDelay: '.08s' }} />
              <div className={`file-line ${declassified ? 'on' : ''}`} style={{ height: declassified ? '18px' : 0, transitionDelay: '.08s' }}>
                allowing an attacker to bypass authentication
              </div>
              <div className={`redact-line ${declassified ? 'on' : ''}`} style={{ width: declassified ? '100%' : '55%', transitionDelay: '.16s' }} />
              <div className={`file-line ${declassified ? 'on' : ''}`} style={{ height: declassified ? '18px' : 0, transitionDelay: '.16s' }}>
                entirely via the login form.
              </div>
              <div className="file-foot">
                <span className="file-tag">CVSS 9.8</span>
                <span className="file-tag">CWE-89</span>
                <span className="file-tag">AI-Enriched</span>
              </div>
              <div className="file-badge">Ready to ship</div>
            </div>
          </div>
        </div>

        <div className="hero-bottom-row">
          <p className="hero-sub" data-reveal>
            Upload your Nmap, Burp, and Nessus output. RedScribe enriches every finding with AI-written
            impact and remediation, then compiles a report your client would actually pay for.
          </p>
          <div className="hero-actions" data-reveal data-delay="0.1">
            <button className="btn-primary" data-magnetic data-cursor-hover onClick={() => router.push('/login')}>Get Started →</button>
            <button className="btn-ghost" data-magnetic data-cursor-hover onClick={() => setShowDemo(true)}>View Sample</button>
          </div>
          <div className="hero-index" data-reveal data-delay="0.2">F01</div>
        </div>
      </section>

      <div
        className="marquee-band"
        onMouseEnter={() => { marqueeHoverA.current = true; }}
        onMouseLeave={() => { marqueeHoverA.current = false; }}
      >
        <div className="marquee-track" ref={marqueeARef}>
          {[...MARQUEE_A, ...MARQUEE_A].map((w, i) => (
            <span key={i} className={`marquee-item ${w === '→' ? 'accent' : ''}`}>{w}</span>
          ))}
        </div>
      </div>

      <section className="sec" ref={termRef}>
        <div className="sec-head">
          <div>
            <div className="sec-num" data-reveal>02 — The Transformation</div>
            <h2 className="sec-h" data-reveal data-delay="0.1">From terminal noise to a document you'd sign your name to.</h2>
          </div>
        </div>
        <div className="split-grid" data-reveal data-delay="0.2">
          <div className="split-pane raw">
            <div className="pane-label">Raw Scan Output</div>
            {TERMINAL_LINES.map((l, i) => (
              <div key={i} className="term-line" style={{ color: l.color }}>{l.text}</div>
            ))}
          </div>
          <div className="split-pane clean">
            <div className="pane-label">Exported Report</div>
            <div className="clean-cover">Acme Corp — VAPT 2026</div>
            <div className="clean-client">Confidential · E-Commerce Platform</div>
            <div className="clean-stats">
              <div className="clean-stat"><b style={{ color: '#B23A48' }}>2</b><span>Critical</span></div>
              <div className="clean-stat"><b style={{ color: '#b8860b' }}>2</b><span>High</span></div>
              <div className="clean-stat"><b style={{ color: '#5C7C8A' }}>3</b><span>Medium</span></div>
            </div>
            <div className="clean-finding"><b>SQL Injection — Login Form</b>CVSS 9.8 · CWE-89</div>
            <div className="clean-finding"><b>Broken JWT Validation</b>CVSS 8.1 · CWE-287</div>
          </div>
        </div>
      </section>

      <section className="sec perforation" id="board">
        <div className="sec-head">
          <div>
            <div className="sec-num" data-reveal>02.1 — The Evidence Board</div>
            <h2 className="sec-h" data-reveal data-delay="0.1">Every finding pinned, cross-referenced, and ready to export.</h2>
          </div>
        </div>
        <div className="board-wrap" data-reveal data-delay="0.2">
          <svg className="board-threads">
            <path className="thread-path" d="M 200 20 Q 420 70 640 24" />
            <path className="thread-path" d="M 680 24 Q 900 70 1120 18" />
          </svg>
          <div className="board-cards">
            {EVIDENCE_BOARD.map((f) => (
              <button
                key={f.id}
                className={`board-card tilt-card ${activeExhibit === f.id ? 'open' : ''}`}
                data-cursor-hover
                onClick={() => setActiveExhibit(activeExhibit === f.id ? null : f.id)}
                aria-expanded={activeExhibit === f.id}
              >
                <div className="board-exhibit">EXHIBIT {f.exhibit} · {f.id}</div>
                <div className={`board-sev ${f.sev}`}>{f.sev}</div>
                <div className="board-title">{f.title}</div>
                <div className="board-meta"><span>CVSS {f.cvss}</span><span>{f.cwe}</span></div>
                <div className="board-expand-hint">{activeExhibit === f.id ? '− Hide detail' : '+ View detail'}</div>
              </button>
            ))}
          </div>
          {EVIDENCE_BOARD.filter(f => f.id === activeExhibit).map(f => (
            <div key={f.id} className="board-detail" data-cursor-hover>
              <div className="board-detail-col">
                <div className="board-detail-label">Payload</div>
                <div className="board-detail-code">{f.payload}</div>
              </div>
              <div className="board-detail-col">
                <div className="board-detail-label">CVSS / CWE</div>
                <div className="board-detail-tags">
                  <span className="file-tag">CVSS {f.cvss}</span>
                  <span className="file-tag">{f.cwe}</span>
                </div>
              </div>
              <div className="board-detail-col board-detail-ai">
                <div className="board-detail-label">AI Explanation</div>
                <div className="board-detail-text">{f.ai}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="board-proof" data-reveal data-delay="0.3">
          <div className="board-proof-label">// this is the actual findings list, not a mockup</div>
          <img className="board-proof-shot" src="/screenshots/findings-list.png" alt="Real RedScribe findings list showing severity tags, CWE, and CVSS scores" />
        </div>
      </section>

      <section className="sec" id="features">
        <div className="sec-head">
          <div>
            <div className="sec-num" data-reveal>03 — Inside A Finding</div>
            <h2 className="sec-h" data-reveal data-delay="0.1">Every report is a case file, not a spreadsheet.</h2>
          </div>
        </div>
        <div data-reveal data-delay="0.2">
          <div className="tab-row">
            {TABS.map(t => (
              <button key={t.key} className={`tab-btn ${activeTab === t.key ? 'active' : ''}`} onClick={() => setActiveTab(t.key)} data-cursor-hover>
                {t.label}
              </button>
            ))}
          </div>
          <div className="tab-panel tilt-card" data-cursor-hover>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', color: '#8a8578', letterSpacing: '1.5px', marginBottom: '18px' }}>
              {TABS.find(t => t.key === activeTab)?.tag}
            </div>
            {TABS.find(t => t.key === activeTab)?.body}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-head">
          <div>
            <div className="sec-num" data-reveal>03.1 — One Finding, Every Format</div>
            <h2 className="sec-h" data-reveal data-delay="0.1">Same finding. Same data. Wherever it needs to live.</h2>
          </div>
        </div>
        <div className="format-grid" data-reveal data-delay="0.15">
          <div className="format-col">
            <div className="format-label">PDF Export</div>
            <div className="format-card format-pdf">
              <div className="format-pdf-head">EXHIBIT A · RS-2026-0614-F03</div>
              <div className="format-pdf-title">SQL Injection — Login Form</div>
              <div className="format-pdf-row"><span>Severity</span><b style={{ color: '#B23A48' }}>Critical · 9.8</b></div>
              <div className="format-pdf-row"><span>CWE</span><b>CWE-89</b></div>
              <div className="format-pdf-desc">The login form's username parameter accepts unsanitized input, allowing full authentication bypass.</div>
            </div>
          </div>
          <div className="format-col">
            <div className="format-label">DOCX Export</div>
            <div className="format-card format-docx">
              <div className="format-docx-head"><span className="format-docx-icon">W</span>SQL Injection — Login Form.docx</div>
              <div className="format-docx-body">
                <div className="format-docx-line" style={{ width: '88%' }} />
                <div className="format-docx-line" style={{ width: '64%' }} />
                <div className="format-docx-badge">Critical</div>
                <div className="format-docx-line" style={{ width: '95%' }} />
                <div className="format-docx-line" style={{ width: '72%' }} />
              </div>
            </div>
          </div>
          <div className="format-col">
            <div className="format-label">Share Link</div>
            <div className="format-card format-share">
              <div className="format-share-bar">
                <span className="format-share-dot" />
                <span>redscribe.app/share/8f2a...</span>
              </div>
              <div className="format-share-body">
                <div className="format-share-badge">Critical</div>
                <div className="format-share-title">SQL Injection — Login Form</div>
                <div className="format-share-hint">Read-only · No login required</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="workflow">
        <div className="sec-head">
          <div>
            <div className="sec-num" data-reveal>04 — The Workflow</div>
            <h2 className="sec-h" data-reveal data-delay="0.1">Seven steps, none of them yours to format.</h2>
          </div>
        </div>
        <div className="pipeline" data-reveal data-delay="0.15">
          {[
            ['Upload XML', 'Nmap, Burp, Nessus exports'],
            ['AI Deduplicates', 'Merges overlapping findings'],
            ['AI Writes', 'Impact, remediation, attack path'],
            ['Evidence Attached', 'Screenshots, requests, video'],
            ['PDF', 'Cover, summary, findings, signoff'],
            ['DOCX', 'Same structure, editable'],
            ['Share Link', 'Read-only client view'],
          ].map(([t, d], i, arr) => (
            <div key={t} className="pipeline-item-wrap">
              <div className="pipeline-step">
                <div className="pipeline-n">{String(i + 1).padStart(2, '0')}</div>
                <div className="pipeline-t">{t}</div>
                <div className="pipeline-d">{d}</div>
              </div>
              {i < arr.length - 1 && <div className="pipeline-arrow">→</div>}
            </div>
          ))}
        </div>

        <div className="ai-explainer" data-reveal data-delay="0.25">
          <div className="ai-explainer-label">// what "AI-Enriched" actually means</div>
          <div className="ai-explainer-grid">
            {[
              'Writes the business-impact narrative for each finding',
              'Drafts a remediation recommendation specific to the stack',
              'Calculates CVSS severity from the raw scan signature',
              'Deduplicates overlapping findings across tools',
              'Generates a plausible multi-step attack chain',
              'Produces the executive summary from all findings combined',
            ].map(item => (
              <div key={item} className="ai-explainer-item"><span>✓</span>{item}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec perforation">
        <div className="sec-head">
          <div>
            <div className="sec-num" data-reveal>04.1 — Why Not Just Word?</div>
            <h2 className="sec-h" data-reveal data-delay="0.1">The traditional way was never built for this.</h2>
          </div>
        </div>
        <div className="compare-table" data-reveal data-delay="0.15">
          <div className="compare-row compare-head">
            <div>Traditional Reporting</div>
            <div>RedScribe</div>
          </div>
          {[
            ['Manual copy/paste between tools', 'Automated ingestion from scan output'],
            ['Hours per report', 'Minutes per report'],
            ['Word templates, reformatted each time', 'Structured, consistent report every time'],
            ['Evidence in a separate folder', 'Evidence linked to the finding'],
            ['Formatting drifts between testers', 'One consistent output, every tester'],
          ].map(([a, b]) => (
            <div key={a} className="compare-row">
              <div className="compare-old">{a}</div>
              <div className="compare-new">{b}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="sec" id="team">
        <div className="sec-head">
          <div>
            <div className="sec-num" data-reveal>04.2 — Team &amp; Access Control</div>
            <h2 className="sec-h" data-reveal data-delay="0.1">Bring your team into the case file, not just yourself.</h2>
          </div>
        </div>
        <div className="team-grid">
          <div data-reveal data-delay="0.15">
            <div className="team-shot-label">Workspace members</div>
            <div className="dash-window">
              <div className="dash-bar">
                <span className="dash-dot" style={{ background: '#B23A48' }} />
                <span className="dash-dot" style={{ background: '#C9A227' }} />
                <span className="dash-dot" style={{ background: '#5C7C8A' }} />
                <span className="dash-url">app.redscribe.dev/settings/workspace</span>
              </div>
              <img className="dash-shot" src="/screenshots/workspace-members.png" alt="RedScribe workspace members list with role assignment" />
            </div>
          </div>

          <div data-reveal data-delay="0.25">
            <div className="team-shot-label">Invite links</div>
            {/* TODO(Salman): swap this coded mockup for the real invite-links screenshot once re-sent */}
            <div className="invite-mock">
              <div className="invite-mock-head">
                <span>Invite Links</span>
                <span className="invite-mock-count">2 generated</span>
              </div>
              <div className="invite-mock-controls">
                <div className="invite-mock-field">
                  <span>Role</span>
                  <div className="invite-mock-select">Tester</div>
                </div>
                <div className="invite-mock-field">
                  <span>Expires in</span>
                  <div className="invite-mock-select">7 days</div>
                </div>
                <div className="invite-mock-btn">+ Generate Invite Link</div>
              </div>
              <div className="invite-mock-row">
                <span className="invite-mock-role tester">TESTER</span>
                <span className="invite-mock-token">/join?token=sC9gpFcVqLB_6d3jZLjKjzAxaJ20h-rj</span>
                <span className="invite-mock-status ok">Expires 13/07/2026 · Used</span>
              </div>
              <div className="invite-mock-row">
                <span className="invite-mock-role viewer">CLIENT VIEWER</span>
                <span className="invite-mock-token">/join?token=R17TVVXs4d6CIGvGsnefQyCYMQpQI3n1</span>
                <span className="invite-mock-status expired">Expires 07/07/2026 · Expired</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="stats-row">
          {[['10x', 'Faster reporting'], ['20+', 'Finding templates'], ['3', 'Scan formats'], ['100%', 'Client-ready']].map(([v, l], i) => (
            <div key={l} className="stat" data-reveal data-delay={`${i * 0.06}`}>
              <div className="stat-v">{v}</div>
              <div className="stat-l">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <div
        className="marquee-band"
        id="tools"
        onMouseEnter={() => { marqueeHoverB.current = true; }}
        onMouseLeave={() => { marqueeHoverB.current = false; }}
      >
        <div className="marquee-track" ref={marqueeBRef}>
          {[...MARQUEE_B, ...MARQUEE_B].map((w, i) => (
            <span key={i} className={`marquee-item ${w === '·' ? 'accent' : ''}`}>{w}</span>
          ))}
        </div>
      </div>

      <div className="cta perforation">
        <div className="cta-tag" data-reveal>Early access open</div>
        <h2 className="cta-h" data-reveal data-delay="0.1">Stop writing.<br/>Start shipping.</h2>
        <p className="cta-sub" data-reveal data-delay="0.2">Free during beta · No credit card · Unlimited exports</p>
        <div data-reveal data-delay="0.3">
          <button className="btn-primary" data-magnetic data-cursor-hover onClick={() => router.push('/login')}>Get Early Access →</button>
        </div>
      </div>

      <footer className="footer">
        <img
          src="/logo.png"
          alt="RedScribe"
          className="footer-sig-logo"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        />
        <div className="footer-bottom">
          <img src="/logo.png" alt="RedScribe" className="footer-logo-small" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
          <div className="footer-t">AI-Powered Pentest Reporting</div>
          <div className="footer-t">
            © 2026 RedScribe · Developed by{' '}
            <a href="https://salman2610.github.io/" target="_blank" rel="noopener noreferrer" style={{ color: '#B23A48', textDecoration: 'none' }}>Salmanul Faris</a>
            {' · '}
            <a href="https://www.linkedin.com/in/p-salmanul-faris-68b733249/" target="_blank" rel="noopener noreferrer" style={{ color: '#B23A48', textDecoration: 'none' }}>LinkedIn</a>
          </div>
        </div>
      </footer>

      {showDemo && (
        <div className="demo-ov" onClick={() => setShowDemo(false)}>
          <div className="demo-modal demo-modal-pdf" onClick={e => e.stopPropagation()}>
            <div className="demo-bar">
              <div className="demo-dot" style={{ background: '#B23A48' }} onClick={() => setShowDemo(false)} />
              <div className="demo-dot" style={{ background: '#C9A227' }} />
              <div className="demo-dot" style={{ background: '#7fae8f' }} />
              <div className="demo-url">sample_report.pdf</div>
              <a className="demo-open-tab" href="/sample_report.pdf" target="_blank" rel="noopener noreferrer">Open in new tab ↗</a>
            </div>
            <iframe
              className="demo-pdf-frame"
              src="/sample_report.pdf"
              title="RedScribe sample report"
            />
          </div>
        </div>
      )}
    </>
  );
}
