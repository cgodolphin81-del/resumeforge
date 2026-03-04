# ResumeForge — Free Professional Resume Builder

A completely free, browser-based resume builder that generates professional PDF resumes. No signup, no server, no data collection.

## Features

- **Live Preview** — Real-time resume preview as you type
- **3 Templates** — Classic (traditional), Modern (two-column with accent), Minimal (clean whitespace)
- **PDF Export** — One-click download using jsPDF
- **ATS-Friendly** — Clean formatting that passes applicant tracking systems
- **Privacy First** — Everything runs in the browser; no data leaves the page
- **Mobile Responsive** — Works on desktop, tablet, and mobile
- **SEO Optimised** — Tips page with 25 resume writing tips

## Files

| File | Purpose |
|------|---------|
| `index.html` | Main builder page with form + live preview |
| `style.css` | All styling — corporate blue/grey palette |
| `builder.js` | Form logic, state management, PDF export |
| `templates.js` | 3 resume templates (HTML preview + PDF rendering) |
| `tips.html` | SEO content — 25 resume writing tips |

## Deployment

Static site — deploy anywhere:

```bash
# GitHub Pages: push to main branch, enable Pages in repo settings
# Netlify: drag & drop the folder
# Any static host: upload all files
```

## Dependencies

- [jsPDF 2.5.2](https://github.com/parallax/jsPDF) — loaded from CDN
- [Inter font](https://fonts.google.com/specimen/Inter) — Google Fonts
- No build step, no npm, no framework

## License

MIT
