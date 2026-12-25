# alsumary.art

Static site, no build step. Netlify publishes this folder as it is.

- `content/site.json` holds all text, links and photo lists. Edit it from app.pagescms.org.
- `img/shots/` holds web copies of the photos (`name.jpg`, plus `name-s.jpg` for phones).
- `img/uploads/` is where photos uploaded from the dashboard go. Export at about 2200 px wide, under 700 KB.
- `img/brand/` holds the logo files.
- `site.js` runs the eye animation, `style.css` the design. Brand font: Jost, in `fonts/`.

Preview on a Mac: `ruby -run -e httpd . -p 8123`, then open http://localhost:8123
