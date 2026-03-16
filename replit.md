# Adarsh Raj Portfolio

## Overview

Personal developer portfolio for Adarsh Raj — a B.Tech CSE student at SRM University AP. Built with React + Vite, Tailwind CSS, and shadcn/ui components.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Portfolio frontend**: React + Vite (artifacts/portfolio)
- **API server**: Express 5 (artifacts/api-server) — not used by portfolio, available for future backend
- **Database**: PostgreSQL + Drizzle ORM (available but not used)
- **UI**: Tailwind CSS + shadcn/ui

## Structure

```text
artifacts/
├── portfolio/      # Personal portfolio React app (served at /)
│   ├── src/
│   │   ├── data/portfolio.ts   # All content data (owner info, skills, projects, etc.)
│   │   ├── pages/home.tsx      # Main portfolio page
│   │   ├── App.tsx
│   │   └── index.css
│   └── index.html              # SEO metadata
├── api-server/     # Express API server (not currently used by portfolio)
└── mockup-sandbox/ # Design prototyping sandbox
lib/                # Shared libraries (api-spec, api-client-react, api-zod, db)
```

## Portfolio Sections

1. **Hero** — Name, title, tagline, location, university, social links
2. **About** — Personal overview paragraphs
3. **Skills** — Grouped by category (Languages, Frontend, Backend, Database/Cloud, Systems)
4. **Experience** — Education entry at SRM University AP
5. **Projects** — 4 project cards with stack badges

## Content Updates

All portfolio content lives in `artifacts/portfolio/src/data/portfolio.ts`:
- `owner` — personal info (name, title, university, location, hero text)
- `socialLinks` — social platform links (currently empty, ready to fill)
- `skills` — skill groups
- `experience` — education/work experience
- `projects` — project cards

## SEO

- Title: "Adarsh Raj | Developer Portfolio"
- Description: "B.Tech CSE student at SRM University AP passionate about full-stack development..."
- Open Graph + Twitter Card meta tags in index.html
