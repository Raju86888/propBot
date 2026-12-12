# PropBot

Mobile-first PWA: a seller enters property details once, gets a shareable link and printable QR code, and buyers chat with an assistant that answers only from that property's data. Leads are captured only when a buyer wants to negotiate or book a visit. See `SPEC.md` for the full spec.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build (PWA service worker generated)
npm run preview    # serve the production build
```

Optional: copy `.env.example` to `.env` and set `VITE_LLM_ENDPOINT` to a proxy URL. The proxy receives `POST { system, messages, property }` and must return `{ "reply": "..." }`. Never put an API key in client code. Without it, the app runs in fallback mode: fact questions are answered from templates, everything else gets the standard refusal plus a "Book a visit" button.

## Deploying (Netlify)

Build command `npm run build`, publish directory `dist`. `public/_redirects` is copied into `dist` and rewrites every path to `index.html`; without it, opening a QR/share link (`/p/:id`) directly returns Netlify's 404 page. Other static hosts need an equivalent "single-page app fallback" rule.

## Routes

- `/` landing: choose Buyer or Seller
- `/seller` seller dashboard, property form, QR generator
- `/leads` leads and repetitive-question stats
- `/buyer` buyer sign-in, then pick a property on this device
- `/p/:propertyId` buyer chat (QR and share links open this directly)

## Sign-in (name + mobile)

- **Seller:** the first visit to `/` creates an account (name + mobile); after that, signing in needs the same details. **Sign out** keeps your data.
- **Buyer:** asked for name + mobile before chatting. Each buyer who opens a property is saved as an **Enquiry** lead in `/leads`, and the lead forms are prefilled. The dashboard's **Open buyer view** link (adds `?preview=1`) shows a "Seller preview" that skips buyer sign-in and records no enquiry; every other way in runs the full buyer flow.
- There is **no OTP**: numbers are not verified, so this is a convenience gate and not security. Anyone with access to the device's browser can bypass it.

## Known MVP limitation

Storage is `localStorage` only (no backend). The share link and QR embed the property as `?d=<base64url JSON>`, so a buyer on another device can open it. But the buyer's chat, analytics and leads are saved in the **buyer's** browser, not the seller's. Leads and buyer enquiries reach the seller on another device only through the "Send details on WhatsApp" button, which needs the seller's optional phone number on the property.
