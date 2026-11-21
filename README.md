# ⚡ Vesper — Keyboard-First Developer Workspace UI

[![Live Demo](https://img.shields.io/badge/Demo-vesper----ai.vercel.app-2B73EB?style=for-the-badge&logo=vercel&logoColor=white)](https://vesper--ai.vercel.app)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Motion](https://img.shields.io/badge/Motion-13.2-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://motion.dev/)

> A keyboard-first, low-latency developer workspace UI exploring **60 FPS GPU-composited spring animations**, interactive command palettes, and **local-first state persistence**.

🔗 **Live Demo:** [vesper--ai.vercel.app](https://vesper--ai.vercel.app)

---

## 💡 About The Project

Vesper is a focused frontend UI engineering exploration designed to bring desktop-grade responsiveness and tactile keyboard workflows to the browser:

- **60 FPS GPU-Composited Motion**: Spring-damped transitions (`useSpring`, `useTransform`, `AnimatePresence`) animate strictly compositor-friendly properties (`transform` and `opacity`) to stay inside a 16.6ms frame budget with zero layout shift.
- **Keyboard-First Command Palette**: Interactive floating HUD supporting global shortcuts (<kbd>Esc</kbd>, <kbd>⌘</kbd>+<kbd>H</kbd> / <kbd>Ctrl</kbd>+<kbd>H</kbd>, arrow keys, and <kbd>⌘</kbd>+<kbd>↵</kbd>).
- **Local-First State Persistence**: Active code buffers, command palette selections, and focus-mode visibility persist directly in `localStorage` and hydrate synchronously on load.
- **Refined Design System**: Harmonizes editorial serif headings (*EB Garamond*), crisp sans-serif UI copy (*Inter*), and monospaced code blocks (*JetBrains Mono*) with translucent glass surfaces and subtle depth layering.

---

## 🛠️ Tech Stack

| Technology | Role | Details |
| :--- | :--- | :--- |
| **[React 19](https://react.dev/)** | Core Library | Component architecture, hooks, and local-first state handling |
| **[TypeScript](https://www.typescriptlang.org/)** | Language | Strict static typing and component prop contracts |
| **[Vite 6](https://vitejs.dev/)** | Build Tool | Fast HMR and optimized production bundling |
| **[Tailwind CSS](https://tailwindcss.com/)** | Styling | Utility-first styling with custom theme tokens and animations |
| **[Motion (`framer-motion`)](https://motion.dev/)** | Animation | Spring physics, dock magnification, and GPU-composited transitions |
| **[Lucide React](https://lucide.dev/)** | Icons | Consistent iconography across all workspace surfaces |

---

## ✨ Key Interactive Modules

### 1. 🖥️ Interactive Workspace & Command HUD (`HudDemo.tsx` + `MacDock.tsx`)
- **Command Palette & Code Buffer**: Switch between code tabs (`lru_cache.py`, `test_lru.py`) and command presets with a typewriter streaming engine.
- **Local-First Persistence**: Selected tabs, active command presets, and HUD visibility persist across reloads via `localStorage`.
- **Fisheye Dock Magnification**: Physics-driven dock magnification responding smoothly to pointer coordinates.
- **Keyboard Shortcuts**: Press <kbd>Esc</kbd> or <kbd>⌘</kbd>+<kbd>H</kbd> / <kbd>Ctrl</kbd>+<kbd>H</kbd> to toggle between the Command HUD and Focus Mode.

### 2. ⚡ Motion & Layout Architecture (`Architecture.tsx`)
- **Frame Budget Matrix**: Highlights GPU transform/opacity compositing, spring damping, local-first sync, and zero CLS.
- **Interactive Split-View Slider**: Draggable comparison slider with preset pills (*Editor Only*, *Split View*, *Command HUD*).
- **Spatial Keyboard Controller**: Reposition the floating HUD panel using physical arrow keys or clickable tactile keycaps.

### 3. 🎛️ Workflow Cards & Tactile Keycaps (`Features.tsx` + `Footer.tsx`)
- Isolated telemetry visualizer bars to prevent parent re-renders.
- Interactive 3D CSS keycaps (<kbd>⌘</kbd> and <kbd>↵</kbd>) wired to physical keyboard listeners.

---

## 🚀 Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/mahmudbuilds/vesper.git
cd vesper

# 2. Install dependencies
bun install
# or: npm install

# 3. Start the development server
bun run dev
# or: npm run dev
```

---

## 📁 Project Structure

```text
vesper/
├── src/
│   ├── components/
│   │   ├── Architecture.tsx   # GPU compositing, split-view slider & spatial controls
│   │   ├── Benchmarks.tsx     # Developer ecosystem & stack marquee
│   │   ├── BrandIcons.tsx     # Custom SVG brand assets
│   │   ├── Faq.tsx            # Collapsible technical FAQ accordion
│   │   ├── Features.tsx       # Workflow & interactive command palette cards
│   │   ├── Footer.tsx         # Interactive 3D keycaps, CLI copy & footer
│   │   ├── Hero.tsx           # Hero banner & primary CTA
│   │   ├── HudDemo.tsx        # Interactive desktop workspace & command HUD
│   │   ├── MacDock.tsx        # Spring-physics magnified dock
│   │   └── Navbar.tsx         # Navigation header & mobile drawer
│   ├── data/
│   │   └── content.ts         # Command scenarios, FAQs, and integrations
│   ├── App.tsx                # Application root & scroll reveal observer
│   ├── main.tsx               # DOM mount entry point
│   └── style.css              # Tailwind directives & custom keyframe animations
├── index.html                 # HTML shell with Google Fonts
├── package.json               # Dependencies & scripts
├── tailwind.config.js         # Tailwind theme configuration
├── tsconfig.json              # TypeScript configuration
└── vite.config.js             # Vite configuration
```
