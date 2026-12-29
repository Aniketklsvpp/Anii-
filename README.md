# Aniket Hubballi — Portfolio

Personal portfolio website for **Aniket Hubballi** ("ani"), showcasing AI, security, and full-stack software engineering projects, built with Next.js, React, TypeScript, and Tailwind CSS.

## Features

- **Interactive ASCII Marine Background**:
  - **ASCII Sharks & Schooling Fish** (`components/SharkBackground.tsx`, `components/sharks/`): Fixed-timestep HTML5 Canvas simulation (`OceanEngine`) with center-column fade for readability and pointer avoidance, adapted from [stackedlol/ascii-sharks](https://github.com/stackedlol/ascii-sharks).
  - **ASCII Koi Fish** (`components/KoiFish.tsx`): Two patterned ASCII koi (orange/red-orange and black/gold) that swim independently, steer around sharks, and react to cursor movement.
  - **Playback & Tab Awareness**: Header play/pause toggle persisted via `localStorage` (`portfolio-paused`), plus automatic pause when the browser tab is hidden.
- **Dark & Light Themes**: Ocean-inspired dark mode (default) and light mode persisted in `localStorage` (`portfolio-theme`) with an inline pre-hydration script to prevent theme flicker.
- **Motion & Navigation**:
  - Signature typewriter hero animation, `IntersectionObserver`-triggered section/item reveals (`FadeSection`, `RevealItem`), and animated section headings (`TiledHeading`).
  - Floating bottom navigation bar (`FloatingNav`) with active-section tracking and a sliding indicator pill.
- **Portfolio Sections**:
  - **Projects** (expandable cards): `tars`, `vega-miti`, `clutch`, and `svayam`.
  - **Experience**, **Recognition**, **Licenses & Certifications**, **Skills**, **Education**, and **Contact**.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: React 19, TypeScript 5, Tailwind CSS v4
- **Fonts** (`next/font/google`): `JetBrains Mono`, `Mrs Saint Delafield`, `Jersey 15`, `Goldman`
- **Graphics**: HTML5 2D Canvas ASCII renderer

## Project Structure

```text
├── app/
│   ├── globals.css          # Theme variables, typography helpers, and CSS animations
│   ├── icon.svg             # Site favicon
│   ├── layout.tsx           # Root layout, fonts, metadata, and theme init script
│   └── page.tsx             # Home page entry rendering PortfolioClient
├── components/
│   ├── sharks/              # ASCII shark simulation (engine, world, renderer, species, math, LICENSE)
│   ├── FadeSection.tsx      # Scroll-triggered section and item reveal components
│   ├── FloatingNav.tsx      # Bottom floating section navigation pill
│   ├── KoiFish.tsx          # Custom ASCII koi fish canvas overlay
│   ├── PortfolioClient.tsx  # Main portfolio page sections and interactive project cards
│   ├── PortfolioProvider.tsx# Theme, animation pause state, and shared shark refs context
│   └── SharkBackground.tsx  # Responsive ASCII shark & fish canvas wrapper
├── data/
│   └── portfolio.ts         # Central editable profile fields and URL helpers
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create a production build
- `npm run start` — Serve the production build
- `npm run lint` — Run ESLint across the project

## Customization

- Update profile placeholders (`tarsRole`, `tarsLanguage`, `tarsRepoUrl`, `beYear`, `linkedinUrl`) in `data/portfolio.ts`.
- Edit project details, experience, recognition, certifications, skills, and contact links in `components/PortfolioClient.tsx`.
- Update site metadata and `metadataBase` in `app/layout.tsx`.

## Acknowledgments

- Background ASCII shark and schooling fish simulation adapted from [stackedlol/ascii-sharks](https://github.com/stackedlol/ascii-sharks) (MIT License — see `components/sharks/LICENSE`).
