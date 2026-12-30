# refractivelabs.com

Static marketing site for Refractive Labs, hosted on GitHub Pages.

- `index.html` — the single-page site
- `assets/style.css` — styles
- `assets/lighthouse.js` — the logo in the hero: scrolling turns its beam once, in 3D
- `assets/favicon.svg` — favicon
- `CNAME` — custom domain for GitHub Pages (do not delete)
- `.nojekyll` — serve files as-is, no Jekyll processing

## Editing

Edit the HTML/CSS directly and push to `main`. GitHub Pages redeploys automatically within a minute or two.

When you change `style.css`, `lighthouse.js` or `grid.js`, raise the `?v=` number where `index.html` loads it. Browsers keep the old file for up to 10 minutes otherwise.

## Local preview

```
python3 -m http.server 8000
```

Then open http://localhost:8000.
