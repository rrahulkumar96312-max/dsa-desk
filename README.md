# DSA Desk — Tracker & Spaced Repetition

A fast, local-first DSA tracker and active-recall revision app built with **React 19 + TypeScript + Vite + Tailwind CSS v4**.

## Features

- **Clean, Custom Problem List:** Starts empty — you add only the problems you are actually solving, with zero pre-filled clutter.
- **Spaced Repetition Revision Engine (`1d -> 3d -> 7d -> 14d -> 30d -> 60d`):**
  - Grade every review as **Forgot**, **Hard**, **Good**, or **Easy**.
  - Next revision date updates automatically and saves to your revision history.
- **Active Recall Mode:** Shows only the problem prompt first, optional hint on click, then reveals pattern, common mistake, complexity, and reference code before grading.
- **Full Problem Editor:** Add/edit/delete custom problems with notes, edge cases, link, confidence score (0–5), and C++/JavaScript/Python snippets.
- **Topic Mastery & 7-Day Forecast:** Live progress breakdown per topic and upcoming review count for the next 7 days.
- **Local-First Backup:** All progress persists in `localStorage` with one-click JSON Export / Import.

## Run on macOS

```bash
cd dsa-desk
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Build for Production

```bash
npm run build
npm run preview
```

## Push to GitHub

```bash
git init
git add .
git commit -m "feat: initial DSA Desk tracker and spaced repetition app"
git branch -M main
git remote add origin https://github.com/<your-username>/dsa-desk.git
git push -u origin main
```

## Project Structure

```text
src/
├── components/
│   ├── ProblemModal.tsx    # Add/edit problem drawer with history
│   ├── RevisionModal.tsx   # Active recall revision session
│   └── TopicMastery.tsx    # 7-day queue chart + topic mastery bars
├── data/
│   └── starterProblems.ts  # 28 core interview problems (C++ snippets)
├── lib/
│   ├── spacedRepetition.ts # Interval ladder, due checks, date helpers
│   └── storage.ts          # localStorage persistence + JSON import/export
├── types.ts                # Data model & constants
└── App.tsx                 # Main tracker workspace
```
