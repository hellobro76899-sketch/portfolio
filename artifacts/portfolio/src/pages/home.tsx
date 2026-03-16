import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { owner, socialLinks, skills, experience, projects } from "@/data/portfolio";
import {
  Github, Linkedin, Twitter, Youtube, MapPin, GraduationCap,
  Globe, ExternalLink, Menu, X, ChevronDown, Code2
} from "lucide-react";

/* ─── Typing animation hook ─── */
function useTyping(words: string[], speed = 80, pause = 2000) {
  const [display, setDisplay] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIndex];
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, charIndex + 1));
        if (charIndex + 1 === current.length) {
          setTimeout(() => setDeleting(true), pause);
        } else {
          setCharIndex(c => c + 1);
        }
      } else {
        setDisplay(current.slice(0, charIndex - 1));
        if (charIndex - 1 === 0) {
          setDeleting(false);
          setWordIndex(i => (i + 1) % words.length);
          setCharIndex(0);
        } else {
          setCharIndex(c => c - 1);
        }
      }
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [charIndex, deleting, wordIndex, words, speed, pause]);

  return display;
}

/* ─── Scroll progress bar ─── */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return (
    <motion.div
      id="scroll-progress"
      style={{ scaleX, width: "100%" }}
    />
  );
}

/* ─── Cursor glow ─── */
function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (glowRef.current) {
        glowRef.current.style.left = `${e.clientX}px`;
        glowRef.current.style.top  = `${e.clientY}px`;
      }
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return <div id="cursor-glow" ref={glowRef} />;
}

/* ─── Floating particles canvas ─── */
function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let rafId: number;

    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const count = 60;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.4 + 0.1,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(148,163,184,${p.alpha})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={canvasRef} id="particles-canvas" className="w-full h-full" />;
}

/* ─── Animated section wrapper ─── */
function FadeUp({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.12 });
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

/* ─── Project card ─── */
function ProjectCard({ project, index }: { project: typeof projects[0]; index: number }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientY - rect.top)  / rect.height - 0.5) * 8;
    const y = ((e.clientX - rect.left) / rect.width  - 0.5) * -8;
    setTilt({ x, y });
  }, []);

  const onMouseLeave = useCallback(() => setTilt({ x: 0, y: 0 }), []);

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
        style={{
          rotateX: tilt.x,
          rotateY: tilt.y,
          transformStyle: "preserve-3d",
        }}
        whileHover={{
          y: -6,
          boxShadow: "0 20px 60px rgba(96,165,250,0.12), 0 8px 20px rgba(0,0,0,0.4)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-md bg-white/5 border border-white/10">
              <Code2 className="h-3.5 w-3.5 text-blue-400" />
            </div>
            <h3 className="font-semibold text-sm text-white/90 leading-tight">
              {project.title}
            </h3>
          </div>
          {project.href && (
            <motion.a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/30 hover:text-white/70 shrink-0"
              whileHover={{ scale: 1.2, rotate: 10 }}
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </motion.a>
          )}
        </div>

        <p className="text-xs text-white/50 leading-relaxed flex-1">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {project.stack.map((tech, i) => (
            <motion.span
              key={tech}
              className="skill-badge inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono border border-white/10 text-white/50 bg-white/3"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: index * 0.1 + i * 0.04 + 0.3 }}
            >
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
  const base =
    "flex items-center justify-center h-8 w-8 rounded-lg border border-white/10 text-white/40 transition-all duration-200";

  if (!href) {
    return (
      <span className={`${base} opacity-40 cursor-not-allowed`} title={label} aria-label={label}>
        {el}
      </span>
    );
  }

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} hover:text-white hover:border-white/30 hover:bg-white/5`}
      aria-label={label}
      title={label}
      whileHover={{ scale: 1.1, y: -2 }}
      whileTap={{ scale: 0.95 }}
    >
      {el}
    </motion.a>
  );
}

/* ─── Loading screen ─── */
function Loader({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1800);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[9999] bg-[#080808] flex flex-col items-center justify-center gap-6 overflow-hidden"
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="scan-line" />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col items-center gap-3"
      >
        <div className="text-lg font-bold tracking-[0.3em] text-white/80 uppercase font-mono">
          Adarsh Raj
        </div>
        <div className="text-xs text-white/30 tracking-widest font-mono">
          Portfolio loading...
        </div>
      </motion.div>
      <motion.div
        className="w-48 h-px bg-white/10 relative overflow-hidden rounded-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ background: "linear-gradient(90deg, #60a5fa, #a78bfa)" }}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.2, delay: 0.4, ease: "easeInOut" }}
        />
      </motion.div>
    </motion.div>
  );
}

/* ─── Main Page ─── */
export default function Home() {
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll();
  const heroParallax = useTransform(scrollY, [0, 600], [0, -80]);

  const typedText = useTyping(
    ["Full Stack Developer", "Backend Engineer", "Problem Solver", "Open Source Contributor"],
    85,
    1800
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { label: "About",      href: "#about" },
    { label: "Skills",     href: "#skills" },
    { label: "Experience", href: "#experience" },
    { label: "Projects",   href: "#projects" },
  ];

  /* stagger container variants */
  const stagger = {
    visible: { transition: { staggerChildren: 0.1 } },
  };
  const fadeItem = {
    hidden:  { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <>
      {/* Loader */}
      <AnimatePresence>
        {!loaded && <Loader onDone={() => setLoaded(true)} />}
      </AnimatePresence>

      {/* Noise texture */}
      <div className="noise-overlay" />

      {/* Cursor glow — desktop only */}
      <div className="hidden md:block">
        <CursorGlow />
      </div>

      {/* Scroll progress */}
      <ScrollProgress />

      <div className="min-h-screen bg-[#080808] text-white relative">

        {/* ── Navbar ── */}
        <motion.header
          className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
            scrolled
              ? "bg-black/70 backdrop-blur-xl border-b border-white/8"
              : "bg-transparent"
          }`}
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, delay: loaded ? 0 : 1.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
            <motion.a
              href="#top"
              className="text-sm font-semibold tracking-tight text-white/80 hover:text-white transition-colors font-mono"
              whileHover={{ scale: 1.04 }}
            >
              ar<span className="text-blue-400">.</span>dev
            </motion.a>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  className="animated-link px-3 py-1.5 text-sm text-white/50 hover:text-white transition-colors rounded-md hover:bg-white/5"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                >
                  {item.label}
                </motion.a>
              ))}
            </nav>

            <button
              className="md:hidden text-white/50 hover:text-white p-1"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="md:hidden overflow-hidden bg-black/90 backdrop-blur-xl border-b border-white/8"
              >
                <div className="px-4 py-3 flex flex-col gap-1">
                  {navItems.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      className="py-2 text-sm text-white/60 hover:text-white transition-colors"
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.header>

        <main className="relative">

          {/* ── Hero ── */}
          <section
            ref={heroRef}
            id="top"
            className="hero-gradient relative min-h-screen flex flex-col justify-center overflow-hidden"
          >
            <Particles />

            {/* Grid overlay */}
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
                `,
                backgroundSize: "60px 60px",
              }}
            />

            <motion.div
              className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-32"
              style={{ y: heroParallax }}
            >
              <motion.div
                variants={stagger}
                initial="hidden"
                animate={loaded ? "visible" : "hidden"}
                className="space-y-6 max-w-3xl"
              >
                {/* Badge */}
                <motion.div variants={fadeItem}>
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-white/5 text-xs text-white/60 font-mono">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Available for internships &amp; collaborations
                  </span>
                </motion.div>

                {/* Name */}
                <motion.h1
                  variants={fadeItem}
                  className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-tight"
                >
                  <span className="text-shimmer">{owner.hero.headline}</span>
                </motion.h1>

                {/* Typing role */}
                <motion.div variants={fadeItem} className="h-8 flex items-center">
                  <span className="text-xl sm:text-2xl text-white/60 font-medium typing-cursor">
                    {typedText}
                  </span>
                </motion.div>

                {/* Tagline */}
                <motion.p variants={fadeItem} className="text-base text-white/40 max-w-xl leading-relaxed">
                  {owner.hero.tagline}
                </motion.p>

                {/* Meta */}
                <motion.div variants={fadeItem} className="flex flex-wrap items-center gap-4 text-sm text-white/35">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {owner.location}
                  </span>
                  <span className="text-white/15">·</span>
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5" />
                    {owner.university}
                  </span>
                </motion.div>

                {/* Social icons */}
                <motion.div variants={fadeItem} className="flex items-center gap-2 pt-1">
                  {socialLinks.map((s) => (
                    <SocialIcon key={s.icon} icon={s.icon} href={s.href} label={s.label} />
                  ))}
                </motion.div>

                {/* CTA buttons */}
                <motion.div variants={fadeItem} className="flex flex-wrap items-center gap-3 pt-2">
                  <motion.a
                    href="#projects"
                    className="glow-button relative inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-black text-sm font-semibold"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    View Projects
                    <ExternalLink className="h-3.5 w-3.5" />
                  </motion.a>
                  <motion.a
                    href="#about"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/15 bg-white/5 text-white text-sm font-semibold hover:bg-white/10 hover:border-white/25 transition-colors"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    About me
                  </motion.a>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Scroll indicator */}
            <motion.div
              className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.5 }}
            >
              <span className="text-xs text-white/20 tracking-widest font-mono uppercase">Scroll</span>
              <ChevronDown className="h-4 w-4 text-white/20 scroll-indicator" />
            </motion.div>
          </section>

          {/* ── Content sections ── */}
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-24 space-y-28">

            {/* ── About ── */}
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
                      <div className="text-xs text-white/25 font-mono uppercase tracking-wider mb-0.5">
                        {item.label}
                      </div>
                      <div className="text-sm text-white/70 font-medium">{item.value}</div>
                    </div>
                  ))}
                </FadeUp>
              </div>
            </section>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

            {/* ── Skills ── */}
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
                      <h3 className="text-xs font-semibold text-white/30 uppercase tracking-widest font-mono">
                        {group.category}
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((skill, si) => (
                          <motion.span
                            key={skill}
                            className="skill-badge inline-flex items-center px-2.5 py-1 rounded-md text-xs border border-white/10 text-white/55 bg-white/3 font-mono"
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: gi * 0.06 + si * 0.04, duration: 0.3 }}
                          >
                            {skill}
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  </FadeUp>
                ))}
              </div>
            </section>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

            {/* ── Experience ── */}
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
                    <motion.div
                      className="glass-card gradient-border rounded-xl p-6 space-y-3"
                      whileHover={{ y: -3, borderColor: "rgba(255,255,255,0.15)" }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-white/90">{exp.role}</h3>
                          <p className="text-sm text-blue-400 font-medium mt-0.5">{exp.organization}</p>
                        </div>
                        <span className="text-xs text-white/30 whitespace-nowrap font-mono shrink-0 mt-0.5">
                          {exp.period}
                        </span>
                      </div>
                      {exp.location && (
                        <p className="text-xs text-white/30 flex items-center gap-1.5">
                          <MapPin className="h-3 w-3" />
                          {exp.location}
                        </p>
                      )}
                      <p className="text-sm text-white/45 leading-relaxed">{exp.description}</p>
                    </motion.div>
                  </FadeUp>
                ))}
              </div>
            </section>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

            {/* ── Projects ── */}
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

          </div>

          {/* ── Footer ── */}
          <footer className="border-t border-white/6">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <p className="text-sm font-semibold text-white/60 font-mono">
                  ar<span className="text-blue-400">.</span>dev
                </p>
                <p className="text-xs text-white/25 mt-1">
                  © {new Date().getFullYear()} {owner.name}. All rights reserved.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {socialLinks.map((s) => (
                  <SocialIcon key={s.icon} icon={s.icon} href={s.href} label={s.label} />
                ))}
              </div>
            </div>
          </footer>
        </main>
      </div>
    </>
  );
}
