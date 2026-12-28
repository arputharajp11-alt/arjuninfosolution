# Arjun Info Solution Website (`https://arjuninfosolution.in/`)

A fast, responsive static website built with HTML, CSS, and vanilla JavaScript.

## Files

- `index.html` — Main landing page (Hero, Services, About Us, Portfolio, Contact, Footer)
- `styles.css` — Responsive styling and modern dark/light layout
- `script.js` — Mobile menu toggle, portfolio category filters, and contact form validation

## Before Going Live

1. **Update Contact Details** in `index.html`:
   - Replace `+91 90000 00000` with your real phone / WhatsApp number.
   - Confirm or update `contact@arjuninfosolution.in` (also in `script.js`).
2. **Optional Contact Form Backend**:
   - Currently, submitting the form validates inputs and opens the visitor's email client (`mailto:`).
   - To receive form submissions directly without opening an email app, connect the form to a static form service such as [Web3Forms](https://web3forms.com/) or [Formspree](https://formspree.io/).
3. **Deploy**:
   - Upload all files (`index.html`, `styles.css`, `script.js`) to your hosting `public_html` folder (Hostinger, cPanel, etc.), or deploy via Cloudflare Pages, Netlify, or Vercel and point `arjuninfosolution.in` to it.
