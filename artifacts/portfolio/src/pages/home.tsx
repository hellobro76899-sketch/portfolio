import { useEffect, useState } from "react";
import { owner, socialLinks, skills, experience, projects } from "@/data/portfolio";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Github,
  Linkedin,
  Twitter,
  Youtube,
  MapPin,
  GraduationCap,
  Globe,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
    >
      {children}
    </a>
  );
}

function SocialIcon({ icon, href, label }: { icon: string; href: string; label: string }) {
  const icons: Record<string, React.ReactNode> = {
    github: <Github className="h-4 w-4" />,
    linkedin: <Linkedin className="h-4 w-4" />,
    twitter: <Twitter className="h-4 w-4" />,
    youtube: <Youtube className="h-4 w-4" />,
    discord: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057.1 18.08.11 18.1.12 18.12a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
      </svg>
    ),
    dailydev: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M1.366 8.478l3.995 6.924a1.5 1.5 0 0 0 2.598 0L11.954 8.5a1.5 1.5 0 0 0 0-1.499L7.959 0.077a1.5 1.5 0 0 0-2.598 0L1.366 7a1.5 1.5 0 0 0 0 1.5v-.022zm10.688 0l3.995 6.924a1.5 1.5 0 0 0 2.598 0L22.642 8.5a1.5 1.5 0 0 0 0-1.499l-3.995-6.924a1.5 1.5 0 0 0-2.598 0L12.054 7a1.5 1.5 0 0 0 0 1.5v-.022z"/>
      </svg>
    ),
  };

  const el = icons[icon] || <Globe className="h-4 w-4" />;

  if (!href) {
    return (
      <span
        className="flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground opacity-50 cursor-default"
        title={label}
        aria-label={label}
      >
        {el}
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
      aria-label={label}
      title={label}
    >
      {el}
    </a>
  );
}

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* SEO / Head via document.title */}

      {/* Navbar */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? "bg-background/90 backdrop-blur border-b border-border/60" : "bg-transparent"
        }`}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
          <a href="#top" className="text-sm font-semibold tracking-tight">
            {owner.name}
          </a>
          <nav className="hidden md:flex items-center gap-6">
            <NavLink href="#about">About</NavLink>
            <NavLink href="#skills">Skills</NavLink>
            <NavLink href="#experience">Experience</NavLink>
            <NavLink href="#projects">Projects</NavLink>
          </nav>
          <button
            className="md:hidden flex items-center text-muted-foreground hover:text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-background border-b border-border px-4 pb-4 flex flex-col gap-3">
            <NavLink href="#about">About</NavLink>
            <NavLink href="#skills">Skills</NavLink>
            <NavLink href="#experience">Experience</NavLink>
            <NavLink href="#projects">Projects</NavLink>
          </div>
        )}
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-20 space-y-20" id="top">

        {/* Hero Section */}
        <section className="flex flex-col gap-6 min-h-[50vh] justify-center py-16">
          <div className="space-y-3">
            <p className="text-sm font-mono text-muted-foreground tracking-widest uppercase">
              Portfolio
            </p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight">
              {owner.hero.headline}
            </h1>
            <p className="text-xl sm:text-2xl text-muted-foreground font-medium">
              {owner.hero.subheadline}
            </p>
            <p className="text-base text-muted-foreground max-w-xl leading-relaxed">
              {owner.hero.tagline}
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 shrink-0" />
            <span>{owner.location}</span>
            <span className="mx-2 text-border">·</span>
            <GraduationCap className="h-4 w-4 shrink-0" />
            <span>{owner.university}</span>
          </div>

          <div className="flex items-center gap-1">
            {socialLinks.map((s) => (
              <SocialIcon key={s.icon} icon={s.icon} href={s.href} label={s.label} />
            ))}
          </div>
        </section>

        <Separator />

        {/* About Section */}
        <section id="about" className="scroll-mt-20 space-y-6">
          <SectionHeading>About</SectionHeading>
          <div className="space-y-4 max-w-2xl">
            {owner.about.map((para, i) => (
              <p key={i} className="text-muted-foreground leading-relaxed">
                {para}
              </p>
            ))}
          </div>
        </section>

        <Separator />

        {/* Skills Section */}
        <section id="skills" className="scroll-mt-20 space-y-6">
          <SectionHeading>Skills</SectionHeading>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((group) => (
              <div key={group.category} className="space-y-3">
                <h3 className="text-sm font-semibold text-foreground/80 uppercase tracking-wider">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="text-xs font-medium"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <Separator />

        {/* Experience Section */}
        <section id="experience" className="scroll-mt-20 space-y-6">
          <SectionHeading>Experience</SectionHeading>
          <div className="space-y-8">
            {experience.map((exp, i) => (
              <div key={i} className="relative pl-4 border-l-2 border-border space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1">
                  <div>
                    <h3 className="font-semibold text-foreground">{exp.role}</h3>
                    <p className="text-sm text-primary font-medium">{exp.organization}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap font-mono">
                    {exp.period}
                  </span>
                </div>
                {exp.location && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {exp.location}
                  </p>
                )}
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <Separator />

        {/* Projects Section */}
        <section id="projects" className="scroll-mt-20 space-y-6">
          <SectionHeading>Projects</SectionHeading>
          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((project) => (
              <div
                key={project.title}
                className="group rounded-xl border border-border bg-card p-5 flex flex-col gap-3 hover:border-foreground/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-card-foreground leading-tight">
                    {project.title}
                  </h3>
                  {project.href && (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
                      aria-label={`View ${project.title}`}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                  {project.description}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <Badge
                      key={tech}
                      variant="outline"
                      className="text-xs font-mono"
                    >
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {owner.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-1">
            {socialLinks.map((s) => (
              <SocialIcon key={s.icon} icon={s.icon} href={s.href} label={s.label} />
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl font-bold tracking-tight">{children}</h2>
  );
}
