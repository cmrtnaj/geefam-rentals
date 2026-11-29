# GeeFam Rentals

The website for GeeFam Rentals, a family-run chair and table rental business in Mabalacat City,
Pampanga.

- **Public site:** packages and prices, a booking form with an availability calendar and a price
  estimate, contact details, and a chat assistant.
- **Admin dashboard** (`/admin.html`): bookings calendar, approving and declining requests,
  stock, and finances. The password is set in n8n, not in this code.

It's built with React, TypeScript and Vite. Bookings, the chat and the admin data go through
**n8n** workflows, which store everything in **Supabase**.

## Run it on your computer

1. Install [Node.js](https://nodejs.org/) (version 20.19 or newer).
2. Start n8n, so that <http://localhost:5678> opens.
3. In this folder, run:
   ```
   npm install
   npm run dev
   ```
4. Open <http://localhost:5173> for the public site, or <http://localhost:5173/admin.html> for
   the admin dashboard. Press **Ctrl+C** in the terminal to stop.

Double-clicking `index.html` won't work; the site only runs through `npm run dev` or a build.

## Put it online

1. Copy `.env.example` to `.env`, and change the four `VITE_…_URL` lines to your public n8n
   address (customers' browsers can't reach `localhost`).
2. Run `npm run build`.
3. Upload everything inside the `dist/` folder to your web host.
4. In n8n, set each webhook's **Allowed Origins** to your website's address.

## Change prices

Prices are kept in three places, and all three must match:

1. **`src/data/packages.ts`:** what the website shows and estimates. Each package is one line
   (`price` is per day). Prices for extra chairs and tables are `CHAIR_PRICE` and
   `TABLE_PRICES` at the top.
2. **n8n → geefam-booking → Check booking node:** the price that's actually saved. n8n works it
   out itself and doesn't trust the website's numbers.
3. **n8n → geefam-chat → Build prompt node:** what the chat assistant tells customers.

## Change package photos

1. Put the photo in the `public/` folder, for example `public/basic.jpg`.
2. In `src/data/packages.ts`, set that package's `image` to the file name, for example
   `image: 'basic.jpg'`. Set `image: ''` to show the built-in drawing instead.

Use JPG photos of 1200 × 800 pixels, all the same size. Keep the chairs and tables in the
middle: the edges get trimmed on some screens, and the "pax" tag covers the top-left corner.
