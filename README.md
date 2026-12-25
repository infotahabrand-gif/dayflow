# DayFlow — Daily Companion Web App

A responsive, zero-dependency, offline-ready daily workspace built with semantic HTML, CSS custom properties, and vanilla JavaScript. All data persists locally in `localStorage`.

## File Structure

- `index.html` — Responsive layout shell (desktop sidebar, mobile bottom nav, all 7 views, modals, and toast container)
- `styles/tokens.css` — CSS custom property token system (`:root`, `[data-mode="classic"]`, `[data-mode="modern"]`, accent presets, and density presets)
- `styles/app.css` — Layout, component styling, micro-animations, and responsive breakpoints (`< 768px` mobile layout)
- `js/store.js` — Client-side state schema, starter sample data, safe `localStorage` I/O, and habit streak calculator
- `js/app.js` — Theme toggling, live clock, tasks, notes, Pomodoro/stopwatch, habits, calculator, unit converter, daily budget, and JSON backup/restore

## Run Locally

Open `index.html` directly in any modern browser, or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
