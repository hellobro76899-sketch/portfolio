import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import emailjs from "@emailjs/browser";
import { owner, socialLinks, skills, experience, projects } from "@/data/portfolio";
import {
  Github, Linkedin, Twitter, Youtube, MapPin, GraduationCap,
  Globe, ExternalLink, Menu, X, ChevronDown, Code2, Send, Mail,
} from "lucide-react";

/* ─── EmailJS config — fill in your own IDs from emailjs.com ─── */
const EMAILJS_SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID  ?? "YOUR_SERVICE_ID";
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? "YOUR_TEMPLATE_ID";
const EMAILJS_PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY  ?? "YOUR_PUBLIC_KEY";

gsap.registerPlugin(ScrollTrigger);

/* ─── Typing hook ─── */
function useTyping(words: string[], speed = 80, pause = 2000) {
  const [display, setDisplay] = useState("");
  const [wi, setWi] = useState(0);
  const [ci, setCi] = useState(0);
  const [del, setDel] = useState(false);
  useEffect(() => {
    const w = words[wi];
    const t = setTimeout(() => {
      if (!del) {
        setDisplay(w.slice(0, ci + 1));
        if (ci + 1 === w.length) setTimeout(() => setDel(true), pause);
        else setCi(c => c + 1);
      } else {
        setDisplay(w.slice(0, ci - 1));
        if (ci - 1 === 0) { setDel(false); setWi(i => (i + 1) % words.length); setCi(0); }
        else setCi(c => c - 1);
      }
    }, del ? speed / 2 : speed);
    return () => clearTimeout(t);
  }, [ci, del, wi, words, speed, pause]);
  return display;
}

/* ─── Scroll progress bar — driven from root, no component hook conflicts ─── */
function useScrollProgressBar(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const bar = document.getElementById("scroll-progress");
    if (!bar) return;
    bar.style.display = "block";
    const update = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? window.scrollY / total : 0;
      bar.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => { window.removeEventListener("scroll", update); if (bar) bar.style.display = "none"; };
  }, [active]);
}

/* ─── Cursor glow ─── */
function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (ref.current) {
        ref.current.style.left = `${e.clientX}px`;
        ref.current.style.top  = `${e.clientY}px`;
      }
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return <div id="cursor-glow" ref={ref} />;
}

/* ─── Floating particles ─── */
function Particles({ count = 50 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf: number;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.4 + 0.3,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      a: Math.random() * 0.35 + 0.08,
    }));
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(148,163,184,${p.a})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [count]);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}

/* ─── FadeUp section wrapper ─── */
function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 36 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Project card with tilt ─── */
function ProjectCard({ project, index }: { project: typeof projects[0]; index: number }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const r = cardRef.current?.getBoundingClientRect();
    if (!r) return;
    setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * 8, y: ((e.clientX - r.left) / r.width - 0.5) * -8 });
  }, []);
  const onLeave = useCallback(() => setTilt({ x: 0, y: 0 }), []);
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28, scale: 0.96 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: index * 0.1 }}
    >
      <motion.div
        ref={cardRef}
        className="glass-card gradient-border rounded-xl p-6 flex flex-col gap-4 cursor-default"
        style={{ rotateX: tilt.x, rotateY: tilt.y, transformStyle: "preserve-3d" }}
        whileHover={{ y: -6, boxShadow: "0 20px 60px rgba(96,165,250,0.12), 0 8px 20px rgba(0,0,0,0.4)" }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-md bg-white/5 border border-white/10">
              <Code2 className="h-3.5 w-3.5 text-blue-400" />
            </div>
            <h3 className="font-semibold text-sm text-white/90">{project.title}</h3>
          </div>
          {project.href && (
            <motion.a href={project.href} target="_blank" rel="noopener noreferrer"
              className="text-white/30 hover:text-white/70 shrink-0" whileHover={{ scale: 1.2, rotate: 10 }}>
              <ExternalLink className="h-3.5 w-3.5" />
            </motion.a>
          )}
        </div>
        <p className="text-xs text-white/50 leading-relaxed flex-1">{project.description}</p>
        <div className="flex flex-wrap gap-1.5">
          {project.stack.map((tech, i) => (
            <motion.span key={tech}
              className="skill-badge inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono border border-white/10 text-white/50 bg-white/3"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: index * 0.1 + i * 0.04 + 0.3 }}>
              {tech}
            </motion.span>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Social icon ─── */
function SocialIcon({ icon, href, label }: { icon: string; href: string; label: string }) {
  const icons: Record<string, React.ReactNode> = {
    github:   <Github className="h-4 w-4" />,
    linkedin: <Linkedin className="h-4 w-4" />,
    twitter:  <Twitter className="h-4 w-4" />,
    youtube:  <Youtube className="h-4 w-4" />,
    discord: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057.1 18.08.11 18.1.12 18.12a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
      </svg>
    ),
    dailydev: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M1.366 8.478l3.995 6.924a1.5 1.5 0 0 0 2.598 0L11.954 8.5a1.5 1.5 0 0 0 0-1.499L7.959 0.077a1.5 1.5 0 0 0-2.598 0L1.366 7a1.5 1.5 0 0 0 0 1.5v-.022zm10.688 0l3.995 6.924a1.5 1.5 0 0 0 2.598 0L22.642 8.5a1.5 1.5 0 0 0 0-1.499l-3.995-6.924a1.5 1.5 0 0 0-2.598 0L12.054 7a1.5 1.5 0 0 0 0 1.5v-.022z"/>
      </svg>
    ),
  };
  const el = icons[icon] ?? <Globe className="h-4 w-4" />;
  const base = "flex items-center justify-center h-8 w-8 rounded-lg border border-white/10 text-white/40 transition-all duration-200";
  if (!href) return <span className={`${base} opacity-40 cursor-not-allowed`} title={label}>{el}</span>;
  return (
    <motion.a href={href} target="_blank" rel="noopener noreferrer"
      className={`${base} hover:text-white hover:border-white/30 hover:bg-white/5`}
      aria-label={label} title={label} whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}>
      {el}
    </motion.a>
  );
}

/* ─── Loader ─── */
function Loader({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const steps = [0, 20, 45, 70, 88, 100];
    let i = 0;
    const tick = () => {
      if (i < steps.length) { setProgress(steps[i++]); setTimeout(tick, i === steps.length ? 300 : 160 + Math.random() * 120); }
      else setTimeout(onDone, 300);
    };
    setTimeout(tick, 200);
  }, [onDone]);
  return (
    <motion.div
      className="fixed inset-0 z-[9999] bg-[#060608] flex flex-col items-center justify-center gap-8 overflow-hidden"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
    >
      {/* scan line */}
      <div className="scan-line" />
      {/* noise */}
      <div className="noise-overlay" />

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="flex flex-col items-center gap-2">
        <div className="text-xl font-bold tracking-[0.35em] text-white/90 uppercase font-mono">
          Adarsh Raj
        </div>
        <div className="text-[11px] text-white/30 tracking-[0.25em] font-mono uppercase">
          Portfolio
        </div>
      </motion.div>

      {/* Progress bar */}
      <motion.div className="flex flex-col items-center gap-2 w-56" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <div className="w-full h-px bg-white/8 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #3b82f6, #8b5cf6, #06b6d4)" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          />
        </div>
        <div className="text-[10px] text-white/20 font-mono tabular-nums">
          {progress.toString().padStart(3, "0")}%
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── INTRO SECTION ─── */
function IntroSection({ onScrollStart, onScrollBack }: { onScrollStart: () => void; onScrollBack: () => void }) {
  const wrapRef  = useRef<HTMLDivElement>(null);
  const textRef  = useRef<HTMLDivElement>(null);
  const bgRef    = useRef<HTMLDivElement>(null);
  const indRef   = useRef<HTMLDivElement>(null);
  const [scrollHint, setScrollHint] = useState(true);

  /* — entrance animation — */
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.1 });
      tl.fromTo(".intro-line", { y: "105%", opacity: 0 },
          { y: "0%", opacity: 1, duration: 1, ease: "power4.out", stagger: 0.12 })
        .fromTo(".intro-sub",  { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.4")
        .fromTo(".intro-indicator", { opacity: 0 },
          { opacity: 1, duration: 0.6 }, "-=0.2");
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  /* — scroll trigger zoom-out transition — */
  useEffect(() => {
    const wrap = wrapRef.current;
    const text = textRef.current;
    const bg   = bgRef.current;
    const ind  = indRef.current;
    if (!wrap || !text || !bg || !ind) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrap,
        start: "top top",
        end: "+=120%",
        pin: true,
        scrub: 1.2,
        onLeave: onScrollStart,
        onEnterBack: onScrollBack,
        onUpdate: (self) => {
          if (self.progress > 0.05) setScrollHint(false);
          if (self.progress <= 0.01) setScrollHint(true);
        },
      },
    });

    tl.to(text, { scale: 1.22, opacity: 0, filter: "blur(14px)", ease: "none" }, 0)
      .to(bg,   { scale: 1.18, opacity: 0, ease: "none" }, 0)
      .to(ind,  { opacity: 0, y: -20, ease: "none" }, 0);

    return () => { tl.kill(); ScrollTrigger.getAll().forEach(t => t.kill()); };
  }, [onScrollStart, onScrollBack]);

  return (
    <div ref={wrapRef} className="relative w-full h-screen overflow-hidden bg-[#060608]">
      {/* Animated gradient bg */}
      <div ref={bgRef} className="absolute inset-0">
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 90% 70% at 20% 25%, rgba(59,130,246,0.09) 0%, transparent 60%), radial-gradient(ellipse 70% 60% at 80% 75%, rgba(139,92,246,0.08) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 50% 50%, rgba(6,182,212,0.05) 0%, transparent 60%)",
        }} />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.035]" style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }} />
        {/* Noise */}
        <div className="noise-overlay" style={{ opacity: 0.03 }} />
      </div>

      {/* Particles */}
      <Particles count={55} />

      {/* Center text */}
      <div ref={textRef} className="relative z-10 flex flex-col items-center justify-center h-full gap-5 px-6 text-center">
        {/* Name — line-by-line reveal */}
        <div className="overflow-hidden">
          <div className="intro-line text-[clamp(2.6rem,8vw,6rem)] font-bold tracking-tight leading-none"
            style={{ fontFamily: "'Saira', sans-serif", background: "linear-gradient(135deg, #fff 30%, #94a3b8 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Adarsh Raj
          </div>
        </div>
        <div className="overflow-hidden">
          <div className="intro-line text-[clamp(1rem,2.5vw,1.5rem)] text-white/45 font-medium tracking-wide">
            Full Stack Developer
          </div>
        </div>

        {/* Tagline */}
        <p className="intro-sub text-sm text-white/25 max-w-md leading-relaxed font-mono mt-2">
          Building scalable web applications and modern web experiences.
        </p>

        {/* Glow ring behind text */}
        <div className="absolute w-[400px] h-[400px] rounded-full pointer-events-none -z-10"
          style={{ background: "radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)" }} />
      </div>

      {/* Scroll indicator */}
      <div ref={indRef} className="intro-indicator absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-20">
        <AnimatePresence>
          {scrollHint && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-2"
            >
              <span className="text-[11px] text-white/30 tracking-[0.2em] font-mono uppercase">
                Scroll to enter
              </span>
              {/* Animated mouse */}
              <div className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center pt-1.5">
                <motion.div
                  className="w-0.5 h-1.5 bg-white/40 rounded-full"
                  animate={{ y: [0, 8, 0], opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
              <motion.div
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              >
                <ChevronDown className="h-3.5 w-3.5 text-white/20" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ─── MAIN PORTFOLIO ─── */
function Portfolio({ visible }: { visible: boolean }) {
  const typedText = useTyping(
    ["Full Stack Developer", "Backend Engineer", "Problem Solver", "Open Source Contributor"],
    85, 1800
  );
  const { scrollY } = useScroll();
  const heroParallax = useTransform(scrollY, [0, 600], [0, -60]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navLoading, setNavLoading] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const triggerNavLoad = useCallback(() => {
    setNavLoading(true);
    setTimeout(() => setNavLoading(false), 700);
  }, []);

  const navItems = [
    { label: "About",      href: "#about"      },
    { label: "Skills",     href: "#skills"      },
    { label: "Experience", href: "#experience"  },
    { label: "Projects",   href: "#projects"    },
    { label: "Contact",    href: "#contact"     },
  ];

  const stagger = { visible: { transition: { staggerChildren: 0.1 } } };
  const fadeItem = {
    hidden:  { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.9, ease: "easeOut" }}
      className="bg-[#080808] text-white relative"
    >
      {/* ── Navbar ── */}
      <motion.header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? "bg-black/70 backdrop-blur-xl border-b border-white/8" : "bg-transparent"
        }`}
        initial={{ y: -60, opacity: 0 }}
        animate={visible ? { y: 0, opacity: 1 } : {}}
        transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <motion.a href="#top" className="text-sm font-semibold tracking-tight text-white/80 hover:text-white font-mono" whileHover={{ scale: 1.04 }}>
            adarsh<span className="text-blue-400">.</span>dev
          </motion.a>
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <motion.a key={item.label} href={item.href}
                className="animated-link px-3 py-1.5 text-sm text-white/50 hover:text-white transition-colors rounded-md hover:bg-white/5"
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={triggerNavLoad}>
                {item.label}
              </motion.a>
            ))}
          </nav>
          <button className="md:hidden text-white/50 hover:text-white p-1" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Nav loading bar */}
        <div className="relative h-[2px] w-full overflow-hidden">
          <AnimatePresence>
            {navLoading && (
              <motion.div
                className="absolute inset-y-0 left-0 h-full"
                style={{ background: "linear-gradient(90deg, #3b82f6, #8b5cf6, #06b6d4)" }}
                initial={{ width: "0%", opacity: 1 }}
                animate={{ width: "100%" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
              />
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden bg-black/90 backdrop-blur-xl border-b border-white/8">
              <div className="px-4 py-3 flex flex-col gap-1">
                {navItems.map((item) => (
                  <a key={item.label} href={item.href} className="py-2 text-sm text-white/60 hover:text-white"
                    onClick={() => { setMenuOpen(false); triggerNavLoad(); }}>
                    {item.label}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <main>
        {/* ── Hero ── */}
        <section id="top" className="hero-gradient relative min-h-screen flex flex-col justify-center overflow-hidden">
          <Particles count={40} />
          <div className="absolute inset-0 opacity-[0.035]" style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }} />

          <motion.div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-32" style={{ y: heroParallax }}>
            <motion.div variants={stagger} initial="hidden" animate={visible ? "visible" : "hidden"} className="space-y-6 max-w-3xl">
              <motion.div variants={fadeItem}>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-white/5 text-xs text-white/60 font-mono">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Available for internships &amp; collaborations
                </span>
              </motion.div>

              <motion.h1 variants={fadeItem} className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-tight"
                style={{ fontFamily: "'Saira', sans-serif" }}>
                <span className="text-shimmer">{owner.hero.headline}</span>
              </motion.h1>

              <motion.div variants={fadeItem} className="h-8 flex items-center">
                <span className="text-xl sm:text-2xl text-white/60 font-medium typing-cursor">{typedText}</span>
              </motion.div>

              <motion.p variants={fadeItem} className="text-base text-white/40 max-w-xl leading-relaxed">
                {owner.hero.tagline}
              </motion.p>

              <motion.div variants={fadeItem} className="flex flex-wrap items-center gap-4 text-sm text-white/35">
                <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{owner.location}</span>
                <span className="text-white/15">·</span>
                <span className="flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5" />{owner.university}</span>
              </motion.div>

              <motion.div variants={fadeItem} className="flex items-center gap-2 pt-1">
                {socialLinks.map((s) => <SocialIcon key={s.icon} icon={s.icon} href={s.href} label={s.label} />)}
              </motion.div>

              <motion.div variants={fadeItem} className="flex flex-wrap items-center gap-3 pt-2">
                <motion.a
                  href="https://github.com/adarshraj964-pixel"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glow-button relative inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-black text-sm font-semibold"
                  whileHover={{ scale: 1.04, boxShadow: "0 0 24px rgba(96,165,250,0.5), 0 0 48px rgba(96,165,250,0.2)" }}
                  whileTap={{ scale: 0.96 }}>
                  View Projects <Github className="h-3.5 w-3.5" />
                </motion.a>
                <motion.a href="#about"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/15 bg-white/5 text-white text-sm font-semibold hover:bg-white/10 hover:border-white/25 transition-colors"
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                  About me
                </motion.a>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
            initial={{ opacity: 0 }} animate={visible ? { opacity: 1 } : {}} transition={{ delay: 1.2 }}>
            <span className="text-xs text-white/20 tracking-widest font-mono uppercase">Scroll</span>
            <ChevronDown className="h-4 w-4 text-white/20 scroll-indicator" />
          </motion.div>
        </section>

        {/* ── Content ── */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-24 space-y-28">

          {/* About */}
          <section id="about" className="scroll-mt-20">
            <FadeUp>
              <div className="flex items-center gap-3 mb-8">
                <span className="text-xs text-white/25 font-mono uppercase tracking-widest">01</span>
                <h2 className="text-2xl font-bold tracking-tight">About</h2>
                <div className="flex-1 h-px bg-white/8" />
              </div>
            </FadeUp>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-4">
                {owner.about.map((para, i) => (
                  <FadeUp key={i} delay={i * 0.08}>
                    <p className="text-white/50 leading-relaxed text-sm">{para}</p>
                  </FadeUp>
                ))}
              </div>
              <FadeUp delay={0.2} className="space-y-3">
                {[
                  { label: "University", value: owner.university },
                  { label: "Location",   value: owner.location   },
                  { label: "Website",    value: owner.website    },
                  { label: "Pronouns",   value: owner.pronouns   },
                ].map((item) => (
                  <div key={item.label} className="glass-card rounded-lg px-3 py-2.5">
                    <div className="text-xs text-white/25 font-mono uppercase tracking-wider mb-0.5">{item.label}</div>
                    <div className="text-sm text-white/70 font-medium">{item.value}</div>
                  </div>
                ))}
              </FadeUp>
            </div>
          </section>

          <div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

          {/* Skills */}
          <section id="skills" className="scroll-mt-20">
            <FadeUp>
              <div className="flex items-center gap-3 mb-8">
                <span className="text-xs text-white/25 font-mono uppercase tracking-widest">02</span>
                <h2 className="text-2xl font-bold tracking-tight">Skills</h2>
                <div className="flex-1 h-px bg-white/8" />
              </div>
            </FadeUp>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((group, gi) => (
                <FadeUp key={group.category} delay={gi * 0.07}>
                  <div className="glass-card rounded-xl p-4 space-y-3 h-full">
                    <h3 className="text-xs font-semibold text-white/30 uppercase tracking-widest font-mono">{group.category}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((skill, si) => (
                        <motion.span key={skill}
                          className="skill-badge inline-flex items-center px-2.5 py-1 rounded-md text-xs border border-white/10 text-white/55 bg-white/3 font-mono"
                          initial={{ opacity: 0, scale: 0.8 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: gi * 0.06 + si * 0.04, duration: 0.3 }}>
                          {skill}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                </FadeUp>
              ))}
            </div>
          </section>

          <div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

          {/* Experience */}
          <section id="experience" className="scroll-mt-20">
            <FadeUp>
              <div className="flex items-center gap-3 mb-8">
                <span className="text-xs text-white/25 font-mono uppercase tracking-widest">03</span>
                <h2 className="text-2xl font-bold tracking-tight">Experience</h2>
                <div className="flex-1 h-px bg-white/8" />
              </div>
            </FadeUp>
            <div className="space-y-6">
              {experience.map((exp, i) => (
                <FadeUp key={i} delay={i * 0.1}>
                  <motion.div className="glass-card gradient-border rounded-xl p-6 space-y-3"
                    whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-white/90">{exp.role}</h3>
                        <p className="text-sm text-blue-400 font-medium mt-0.5">{exp.organization}</p>
                      </div>
                      <span className="text-xs text-white/30 whitespace-nowrap font-mono shrink-0 mt-0.5">{exp.period}</span>
                    </div>
                    {exp.location && (
                      <p className="text-xs text-white/30 flex items-center gap-1.5"><MapPin className="h-3 w-3" />{exp.location}</p>
                    )}
                    <p className="text-sm text-white/45 leading-relaxed">{exp.description}</p>
                  </motion.div>
                </FadeUp>
              ))}
            </div>
          </section>

          <div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

          {/* Projects */}
          <section id="projects" className="scroll-mt-20">

            <FadeUp>
              <div className="flex items-center gap-3 mb-8">
                <span className="text-xs text-white/25 font-mono uppercase tracking-widest">04</span>
                <h2 className="text-2xl font-bold tracking-tight">Projects</h2>
                <div className="flex-1 h-px bg-white/8" />
              </div>
            </FadeUp>
            <div className="grid gap-4 sm:grid-cols-2">
              {projects.map((project, i) => (
                <ProjectCard key={project.title} project={project} index={i} />
              ))}
            </div>
          </section>

          <div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

          {/* Contact */}
          <ContactSection />
        </div>

        {/* Footer */}
        <footer className="border-t border-white/6">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <p className="text-sm font-semibold text-white/60 font-mono">adarsh<span className="text-blue-400">.</span>dev</p>
              <p className="text-xs text-white/25 mt-1">© {new Date().getFullYear()} {owner.name}. All rights reserved.</p>
            </div>
            <div className="flex items-center gap-1.5">
              {socialLinks.map((s) => <SocialIcon key={s.icon} icon={s.icon} href={s.href} label={s.label} />)}
            </div>
          </div>
        </footer>
      </main>
    </motion.div>
  );
}

/* ─── CONTACT SECTION ─── */
function ContactSection() {
  const formRef = useRef<HTMLFormElement>(null);
  const [fields, setFields] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  const validate = () => {
    const e: Record<string, string> = {};
    if (!fields.name.trim())    e.name    = "Name is required.";
    if (!fields.email.trim())   e.email   = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(fields.email)) e.email = "Enter a valid email.";
    if (!fields.message.trim()) e.message = "Message is required.";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    setStatus("sending");
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        { from_name: fields.name, from_email: fields.email, message: fields.message },
        EMAILJS_PUBLIC_KEY,
      );
      setStatus("success");
      setFields({ name: "", email: "", message: "" });
    } catch {
      setStatus("error");
    }
  };

  const inputCls = (err?: string) =>
    `w-full bg-white/4 border ${err ? "border-red-500/60" : "border-white/10"} rounded-lg px-4 py-2.5 text-sm text-white/80 placeholder:text-white/25 focus:outline-none focus:border-blue-500/50 focus:bg-white/6 transition-colors`;

  return (
    <section id="contact" className="scroll-mt-20">
      <FadeUp>
        <div className="flex items-center gap-3 mb-8">
          <span className="text-xs text-white/25 font-mono uppercase tracking-widest">05</span>
          <h2 className="text-2xl font-bold tracking-tight">Contact Me</h2>
          <div className="flex-1 h-px bg-white/8" />
        </div>
      </FadeUp>

      <div className="grid md:grid-cols-5 gap-10">
        {/* Left blurb */}
        <FadeUp delay={0.05} className="md:col-span-2 space-y-4">
          <p className="text-sm text-white/45 leading-relaxed">
            Have a project idea, collaboration proposal, or just want to say hello? Fill in the form and I'll get back to you as soon as possible.
          </p>
          <div className="flex items-center gap-2 text-sm text-white/35">
            <Mail className="h-4 w-4 text-blue-400 shrink-0" />
            <span className="font-mono">adarshraj964@gmail.com</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-white/35">
            <MapPin className="h-4 w-4 text-blue-400 shrink-0" />
            <span>{owner.location}</span>
          </div>
        </FadeUp>

        {/* Form */}
        <FadeUp delay={0.12} className="md:col-span-3">
          <form ref={formRef} onSubmit={handleSubmit} className="glass-card gradient-border rounded-xl p-6 space-y-4">
            <div>
              <label className="text-xs text-white/35 font-mono uppercase tracking-wider block mb-1.5">Name</label>
              <input
                type="text"
                placeholder="Your name"
                className={inputCls(errors.name)}
                value={fields.name}
                onChange={e => setFields(f => ({ ...f, name: e.target.value }))}
              />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="text-xs text-white/35 font-mono uppercase tracking-wider block mb-1.5">Email</label>
              <input
                type="email"
                placeholder="your@email.com"
                className={inputCls(errors.email)}
                value={fields.email}
                onChange={e => setFields(f => ({ ...f, email: e.target.value }))}
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="text-xs text-white/35 font-mono uppercase tracking-wider block mb-1.5">Message</label>
              <textarea
                rows={4}
                placeholder="Your message..."
                className={`${inputCls(errors.message)} resize-none`}
                value={fields.message}
                onChange={e => setFields(f => ({ ...f, message: e.target.value }))}
              />
              {errors.message && <p className="text-xs text-red-400 mt-1">{errors.message}</p>}
            </div>

            <motion.button
              type="submit"
              disabled={status === "sending"}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white text-black text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
              whileHover={status !== "sending" ? { scale: 1.02, boxShadow: "0 0 20px rgba(96,165,250,0.4)" } : {}}
              whileTap={status !== "sending" ? { scale: 0.97 } : {}}
            >
              {status === "sending" ? (
                <>
                  <motion.span
                    className="h-3.5 w-3.5 rounded-full border-2 border-black/40 border-t-black"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }}
                  />
                  Sending…
                </>
              ) : (
                <><Send className="h-3.5 w-3.5" /> Send Message</>
              )}
            </motion.button>

            <AnimatePresence>
              {status === "success" && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="text-sm text-emerald-400 text-center pt-1"
                >
                  Message sent! I'll get back to you soon.
                </motion.p>
              )}
              {status === "error" && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="text-sm text-red-400 text-center pt-1"
                >
                  Something went wrong. Please try again or email me directly.
                </motion.p>
              )}
            </AnimatePresence>
          </form>
        </FadeUp>
      </div>
    </section>
  );
}

/* ─── ROOT COMPONENT ─── */
export default function Home() {
  const [phase, setPhase] = useState<"loading" | "intro" | "portfolio">("loading");
  const lenisRef = useRef<Lenis | null>(null);
  useScrollProgressBar(phase === "portfolio");

  /* Initialise Lenis smooth scroll once we're past the loader */
  useEffect(() => {
    if (phase === "loading") return;

    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove((time) => lenis.raf(time * 1000));
    };
  }, [phase]);

  return (
    <div className="bg-[#060608] overflow-x-hidden">
      {/* Noise texture */}
      <div className="noise-overlay" />

      {/* Cursor glow — desktop */}
      <div className="hidden md:block"><CursorGlow /></div>

      {/* Scroll progress bar (raw div, driven by hook below) */}
      <div id="scroll-progress" style={{ display: "none", transform: "scaleX(0)" }} />

      {/* ── Loader ── */}
      <AnimatePresence>
        {phase === "loading" && (
          <Loader onDone={() => setPhase("intro")} />
        )}
      </AnimatePresence>

      {/* ── Intro + Portfolio (both mounted together so GSAP scroll pins work) ── */}
      {phase !== "loading" && (
        <>
          <IntroSection onScrollStart={() => setPhase("portfolio")} onScrollBack={() => setPhase("intro")} />
          <Portfolio visible={phase === "portfolio"} />
        </>
      )}
    </div>
  );
}
