<h1 align="center">CCNA 200-301 Exam Workbench</h1>

<div align="center">

  [![Status](https://img.shields.io/badge/status-active-success.svg)]()
  [![Exam](https://img.shields.io/badge/Cisco-CCNA%20200--301-049fd9.svg)](https://learningnetwork.cisco.com/s/ccna-exam-topics)
  [![GitHub Issues](https://img.shields.io/github/issues/silatanui/CCNA.svg)](https://github.com/silatanui/CCNA/issues)
  [![GitHub Pull Requests](https://img.shields.io/github/issues-pr/silatanui/CCNA.svg)](https://github.com/silatanui/CCNA/pulls)
  [![Zero Build](https://img.shields.io/badge/build-none%20(static%20ES%20modules)-blue.svg)]()

</div>

---

<p align="center">
  A self-contained browser revision workbench for the Cisco CCNA (200-301) exam: topic quizzes, timed simulations, 20 Packet Tracer-style CLI labs, a photo-based hardware primer, IPv4 subnetting drills, and CLI flashcards.
</p>

<p align="center">
  <img src="./docs/preview.png" alt="CCNA 200-301 Exam Workbench preview" width="900">
</p>

## Table of Contents

- [About](#about)
- [Getting Started](#getting_started)
- [Project Structure](#project_structure)
- [Usage](#usage)
- [Running the Tests](#tests)
- [Deployment](#deployment)
- [Built Using](#built_using)
- [Companion Repository](#companion)
- [Authors](#authors)
- [Acknowledgements](#acknowledgements)

## About <a name="about"></a>

**CCNA 200-301 Exam Workbench** is a lightweight, offline-friendly study application built with plain HTML, CSS, and native JavaScript ES modules. There are no frameworks to install and no build pipeline to run — serve the folder over HTTP and open it in any modern browser.

All progress (mastered questions, missed queue, flagged items, completed labs, primer checks, and subnetting streaks) is saved locally in `localStorage`.

### Exam Coverage

| View | Contents |
| --- | --- |
| **Study map** | Weighted readiness gauge against the 82.5% (825/1000) CCNA target across all 6 blueprint domains |
| **Practice quiz** | 120 questions split into 6 domain quizzes (max 40 questions per session), mixed drills, and Missed/Flagged queues; results revealed at the end |
| **Exam sim** | Blueprint-weighted timed simulations (20, 40, 60, or 100 questions) with countdown clock, navigator, flagging, and scaled score report |
| **Lab workspace** | 20 interactive Cisco IOS CLI & topology labs (SSH, VLANs, trunking, static routes, DHCP, ROAS, LACP, Rapid-PVST+, OSPF, HSRP, PAT/NAT, Port Security, IPv6, ACLs, troubleshooting) with live verification |
| **Device primer** | 4 visual modules (Hardware, Cabling, Topologies, Reading Diagrams) using real Wikimedia Commons photos with separate end-of-quiz checks |
| **Subnetting lab** | Infinite IPv4 subnetting generator (Basic `/24–/30`, Intermediate `/16–/23`, Advanced wildcard masks) with magic-number breakdowns |
| **CLI flashcards** | 16 high-frequency Cisco IOS verification and configuration cards |

## Getting Started <a name="getting_started"></a>

These instructions get a local copy running on your machine for studying or development. Because the app uses native ES modules (`<script type="module">`), open it through a local HTTP server rather than double-clicking `index.html` over `file://`.

### Prerequisites

You only need a modern web browser and **any one** local static server:

- **XAMPP / Apache** (place the repo inside `htdocs/CCNA`)
- **Python 3** (`python -m http.server`)
- **Node.js** (`npx serve`) or VS Code **Live Server**

### Installing

1. Clone the repository:

```bash
git clone https://github.com/silatanui/CCNA.git
cd CCNA
```

2. Start a local static server (pick one):

```bash
# Option A: Python 3
python -m http.server 8000

# Option B: Node.js
npx serve .
```

3. Open the app in your browser:

```text
http://localhost:8000
```

*(If using XAMPP under `C:\xampp\htdocs\CCNA`, open `http://localhost/CCNA/`.)*

## Project Structure <a name="project_structure"></a>

```text
CCNA/
├── index.html                  # Application shell, sidebar, topbar, and view containers
├── styles/
│   ├── tokens.css              # Design tokens (OKLCH colors, typography, spacing, radii)
│   ├── base.css                # Reset, typography defaults, and shared primitives
│   └── app.css                 # Layout, cards, quiz stage, lab workspace, and responsive rules
├── scripts/
│   ├── app.js                  # Main SPA router, quiz engine, exam sim, primer, subnetting, flashcards
│   └── lab-sim.js              # Interactive Cisco IOS CLI parser, topology renderer, and 20 lab definitions
├── data/
│   ├── questions.js            # 6 CCNA domains, 120 questions, 16 CLI flashcards, and study resources
│   ├── primer.js               # 4 Device & Topology Primer modules (27 lessons, 32 quiz items)
│   └── primer-media.js         # Attribution and local paths for Wikimedia Commons hardware/diagram images
├── assets/
│   ├── world-network.svg       # Subtle animated world-map background
│   └── primer/                 # Local CC/PD hardware photos and topology diagrams
├── tools/
│   ├── verify-labs.mjs         # Automated CLI walkthrough verifier for all 20 Packet Tracer labs
│   ├── fetch-primer-images.mjs # Script to refresh/verify Wikimedia Commons media assets
│   └── build-world-map.mjs     # Generator for assets/world-network.svg
└── docs/
    └── preview.png             # Screenshot used in this README
```

## Usage <a name="usage"></a>

- **Sidebar navigation:** Switch between *Study map*, *Device primer*, *CLI flashcards*, *Resources*, *Practice quiz*, *Exam sim*, *Subnetting lab*, and *Lab workspace*.
- **Keyboard shortcuts:**
  - Practice quiz: `1`–`5` select options, `F` flags a question, `Enter` advances to the next question.
  - CLI flashcards: `Space` reveals the answer.
- **Direct URLs:** You can bookmark any view directly, for example:
  - `?view=practice` — Practice quiz topics
  - `?view=exam` — Timed exam simulator
  - `?view=lab` — Packet Tracer CLI lab workspace
  - `?view=subnet` — IPv4 subnetting speed lab
  - `?view=primer` — Device & topology primer

## Running the Tests <a name="tests"></a>

### Verify all 20 Packet Tracer CLI labs

The repository includes an automated verifier that executes reference Cisco IOS solutions against every simulated lab and checks all grading objectives:

```bash
node tools/verify-labs.mjs
```

Expected output: `PASS` for Lab 01 through Lab 20 followed by `All labs verified.`

### Syntax-check JavaScript modules

```bash
node --check scripts/app.js
node --check scripts/lab-sim.js
node --check data/questions.js
```

## Deployment <a name="deployment"></a>

Because there is no build step, the repository can be deployed directly to any static hosting provider:

- **GitHub Pages:** In repository **Settings → Pages**, set the source to the `main` branch (`/` root) and save.
- **Netlify / Vercel / Cloudflare Pages:** Connect the repository with no build command and publish directory `.`.

## Built Using <a name="built_using"></a>

- **HTML5 & Semantic ARIA** — Accessible tabbed workbench layout
- **CSS3 (OKLCH Design Tokens)** — Flat, high-contrast engineering ledger UI
- **Vanilla JavaScript (ES Modules)** — Zero runtime dependencies
- **Wikimedia Commons** — Creative Commons & Public Domain device photography and diagrams (attributed inline)

## Companion Repository <a name="companion"></a>

Studying for Cisco's entry-level networking certification first? Check out the companion repository:

- **[CCST Networking (100-150) Workbench](https://github.com/silatanui/CCST)** — 98 questions covering all 25 official CCST objectives (`1.1–6.3`), 50-minute exam simulator, device primer, and subnetting lab.

## Authors <a name="authors"></a>

- [@silatanui](https://github.com/silatanui) — Project creator and maintainer

## Acknowledgements <a name="acknowledgements"></a>

- [Cisco CCNA 200-301 Exam Topics](https://learningnetwork.cisco.com/s/ccna-exam-topics) — Official blueprint structure
- [Wikimedia Commons](https://commons.wikimedia.org/) — Open-licensed networking hardware photos and topology diagrams
- [The Documentation Compendium](https://github.com/race2infinity/The-Documentation-Compendium) — README structure and documentation guidelines
