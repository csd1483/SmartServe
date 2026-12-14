# SmartServe · Olive & Ember

SmartServe 2.0 is a standalone restaurant management preview. This folder runs separately from the other projects in the workspace.

## Run locally

Requires Node.js 18 or newer. Chart.js and QRCode.js are loaded from jsDelivr, so those two features need an internet connection.

```powershell
cd "D:\my project\project\SmartServe"
npm start
```

Then open <http://localhost:4173>. Stop the server with `Ctrl+C`.

## What works in this preview

- Responsive restaurant landing page, menu search, category filters and vegetarian filter.
- Cart quantities, GST calculation, customer checkout and order numbers.
- Reservation requests with basic same-date/time conflict checks.
- Customer order tracking by order number and phone number.
- Downloadable QR code linking to the live menu.
- Admin workspace with order and reservation status updates, menu CRUD/availability, interactive sales chart and CSV export.
- REST API served by Node and JSON file persistence in `data.json`.

The refreshed UI uses Chart.js for the dashboard revenue chart and QRCode.js to generate the restaurant menu QR code. The current CDN versions are pinned in `index.html`.

The first run creates `data.json` with sample dishes. It stores the preview's orders and reservations locally in this folder.

## Scope

This is a runnable local MVP for demonstration. It does not yet include MySQL, customer/admin authentication, payment gateway verification, image uploads, restaurant/table multi-tenancy, or production-grade reservation capacity handling. Keep it on localhost; those items need to be built before a real commercial deployment.
