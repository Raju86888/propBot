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

## Routes

- `/` seller dashboard, property form, QR generator
- `/p/:propertyId` buyer chat (no login)
- `/leads` leads and repetitive-question stats

## Known MVP limitation

Storage is `localStorage` only (no backend). The share link and QR embed the property as `?d=<base64url JSON>`, so a buyer on another device can open it. But the buyer's chat, analytics and leads are saved in the **buyer's** browser, not the seller's. Leads reach the seller on another device only through the "Send details on WhatsApp" button, which needs the seller's optional phone number on the property.
