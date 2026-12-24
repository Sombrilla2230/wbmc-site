# Woolooware Bay Medical Centre website

Static HTML site, hosted on Netlify. No build step: Netlify publishes this folder as is.

- Pages: `index.html`, `services.html`, `team.html`, `fees.html`, `about.html`, `contact.html`, `careers.html`, `privacy.html`
- Styles: `assets/css/site.css`, scripts: `assets/js/site.js`, fonts self-hosted in `assets/fonts`
- Online booking links all carry `data-book`. To change booking provider (for example to HotDoc), replace the booking URL across the HTML files.
- Contact form uses Netlify Forms (form name `contact`). Set the notification email in Netlify > Forms.
- Old WordPress URLs are redirected in `netlify.toml`.
- `tools/images.txt` + the "Import images from old site" GitHub Action copied the clinic photos from the old site.

## Preview status

This site is a demo and is not live. Every page has a preview banner (marked `PREVIEW BANNER`) and a `noindex` tag. Before launching it on the clinic's domain, remove the banner from every page and the `noindex` tag from every page except `404.html` and `thanks.html`.
