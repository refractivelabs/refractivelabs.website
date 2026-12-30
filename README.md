# refractivelabs.com

Static marketing site for Refractive Labs, hosted on GitHub Pages.

- `index.html` — front page: one line, one large drawing, three short ideas
- `essay/` — the full essay and its chart
- `careers/` — careers page and role descriptions
- `assets/style.css` — styles
- `assets/scene.js` — the logo's dance on hover, and the front page drawing: ships carrying chips past the lighthouse, whose beam follows the pointer
- `assets/apply.js` — the application form on every careers page; it posts to the separate `apply` service, and the person appears in the Inbox column in Talent
- `assets/favicon.svg` — favicon
- `CNAME` — custom domain for GitHub Pages (do not delete)
- `.nojekyll` — serve files as-is, no Jekyll processing

## Editing

Edit the HTML/CSS directly and push to `main`. GitHub Pages redeploys automatically within a minute or two.

When you change `style.css` or `scene.js`, raise the `?v=` number on every page that loads it. Browsers keep the old file for up to 10 minutes otherwise.

## Local preview

```
python3 -m http.server 8000
```

Then open http://localhost:8000.
