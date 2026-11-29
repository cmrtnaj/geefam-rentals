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
