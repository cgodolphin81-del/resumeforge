# ResumeForge — Maintenance Guide

## Architecture

Pure static site. No build tools, no server, no database. All state lives in JavaScript memory during the session.

```
index.html      → Entry point, loads CSS + JS
style.css       → All styles (CSS custom properties for theming)
builder.js      → IIFE module: form state, rendering, PDF export
templates.js    → Template definitions: renderPreview() + renderPDF()
tips.html       → Standalone SEO content page
```

## Common Tasks

### Add a New Template

1. Open `templates.js`
2. Add a new key to the `Templates` object following the existing pattern
3. Implement `renderPreview(data)` — returns HTML string for live preview
4. Implement `renderPDF(doc, data)` — draws onto a jsPDF document
5. Add a button in `index.html` inside `.template-select`:
   ```html
   <button data-template="yourtemplate">Your Template</button>
   ```

### Add a New Form Field

1. Add the field to `state` in `builder.js`
2. Add the input in `renderFormSections()`
3. Bind it with `data-field="fieldName"` for auto-sync, or manual `oninput`
4. Update each template in `templates.js` to display the new field

### Update jsPDF Version

Change the CDN URL in `index.html`:
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/X.X.X/jspdf.umd.min.js"></script>
```

### Modify Colour Palette

All colours use CSS custom properties in `:root` at the top of `style.css`. Change `--primary` and related variables.

### Add More Resume Tips

Edit `tips.html`. Follow the existing structure:
```html
<div class="tip">
  <strong>N. Your tip title.</strong>
  <p>Explanation text.</p>
</div>
```

## SEO Checklist

- [ ] Title tags under 60 chars with primary keyword
- [ ] Meta descriptions under 160 chars
- [ ] Canonical URLs set
- [ ] H1 → H2 → H3 hierarchy
- [ ] Internal links between pages
- [ ] Alt text on any images added
- [ ] Schema markup (future: add JobPosting or HowTo schema)

## Performance

- No build step = instant deploys
- Only external dependency: jsPDF CDN (~300KB gzipped)
- Inter font loaded async from Google Fonts
- No images to optimise (SVG icon inline)

## Known Limitations

- jsPDF has limited font support (Times, Helvetica, Courier built-in)
- Complex bullet points render as plain text in PDF
- No data persistence between sessions (could add localStorage)
- Modern template sidebar doesn't extend on PDF page breaks

## Future Enhancements

- localStorage save/load
- Import from LinkedIn JSON
- More templates
- Custom colour picker
- Drag-and-drop section reordering
- Print stylesheet
