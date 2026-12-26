# REX ENGINEERING — portfolio website

Static website (plain HTML / CSS / JavaScript, no libraries; the Barlow font is self-hosted in `fonts/`).

```
index.html projects.html services.html faq.html about.html contact.html 404.html
projects/<id>.html     <- generated, do not edit by hand
sitemap.xml            <- generated
js/config.js           <- firm name, contact, Fiverr stats, testimonials, codes, software
js/projects-data.js    <- every project: text, sheets, `card` (cropped 3:2 thumbnail)
assets/projects/<id>/  <- sheet images (client and site details removed)
tools/build.py         <- rebuilds project pages, sitemap and asset version stamps
```

## Preview
`python -m http.server 5500`, then open http://localhost:5500.

## Add or change a project
1. Put the redacted sheet images in `assets/projects/<id>/` and add an entry to `js/projects-data.js`.
2. Run `python tools/build.py`. It stops if an image is missing.
3. Look at every published sheet by eye for names, addresses, seals and logos.

## Privacy rules
* Crop or blank the title block on every sheet (addresses, client names, drafter names, logos, phones).
* Never put full PDFs in this repository; each project page has a "Request the full set" button.
* Do not publish a sheet that carries another firm's name or seal.
