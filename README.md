# Vanita Jewellers (वनिता ज्वेलर्स)

A luxury dark obsidian & champagne-gold jewellery showcase website featuring real-time gold & silver bullion rates, interactive filtering, a saved Inquiry Tray, and direct WhatsApp ordering/inquiry.

## Features
- **Luxury Glassmorphic UI & Motion:** Floating pill navbar, ambient gold bokeh/stardust canvas, smooth scroll reveals, subtle 3D card tilt, and full mobile responsiveness (`360px+` to desktop).
- **Cinematic Hero & Curated Sections:** 3-slide hero showcase, *The Solstice Collection* spotlight, *Featured Collections* carousel, *The Atelier* craftsmanship card, circular *Exclusive Categories* row, and *The Bespoke Experience* inquiry card.
- **Interactive Catalog & Inquiry Tray:** Category filtering, Quick-View modal with dynamic live estimates, and a `localStorage`-persisted Inquiry Tray to send multiple saved items together on WhatsApp.
- **Live Gold & Silver Bullion Desk:** Real-time indicative INR rates for **24K (999)**, **22K (916)**, **18K (750)**, and **Silver (999)** using free no-key APIs (`api.gold-api.com` + `open.er-api.com`), with `Per 10g / Per 1g` toggle, offline fallback, and a **Quick Value Estimator**.
- **Direct WhatsApp Integration:** One-click WhatsApp inquiry across product cards, Quick-View modal, Inquiry Tray, Bespoke form, and live rate calculator (configure `WHATSAPP_NUMBER` in `app.js`).

## Run Locally
Open `index.html` directly in a browser, or serve locally:

```bash
python3 -m http.server 8000
```

Then visit `http://127.0.0.1:8000`.

## Project Structure
- `index.html` — Semantic layout & custom SVG `VJ` octagonal diamond-cut monogram crest
- `styles.css` — Obsidian & champagne-gold design system and mobile-first responsive rules
- `app.js` — Live gold rate engine, sliders, filters, Inquiry Tray, animations, and WhatsApp links
- `assets/images/` — High-resolution dark-studio jewellery & atelier visuals
- `images/` — Original uploaded reference images

## Hosting on GitHub Pages
1. Go to **Settings → Pages** in this repository.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose branch `main` and folder `/ (root)`, then click **Save**.
