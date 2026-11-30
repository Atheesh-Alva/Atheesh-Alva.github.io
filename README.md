# Atheesh Alva — Portfolio

A static portfolio website hosted with GitHub Pages. `index.html` contains the
page layout and design, `portfolio.json` is the source of truth for profile,
skills, projects, case studies, and translations, and `scripts/portfolio.js`
loads and renders that data in the browser.

To publish, enable GitHub Pages in the repository settings and select the `main`
branch with the repository root as the source.

Edit `portfolio.json` to update the portfolio content. Preview locally with a
static web server (for example, `python3 -m http.server`) because the browser
loads the JSON file with `fetch`; opening `index.html` directly as a `file://`
URL will not work.
