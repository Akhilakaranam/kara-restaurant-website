# KARA Restaurant Website

A responsive restaurant website preview with a category-based Indian menu, dish details, cart, demo checkout, order history, and guest reviews.

## Preview

The site is a static website and has no build step. Open `index.html` locally or use the GitHub Pages link after deployment.

## Demo behavior

- Orders and reviews are stored only in the current browser.
- The restaurant is not notified and no payment is processed.
- Address, contact number, and opening hours are placeholders until the restaurant owner provides the real details.

## Before launch

Update `config.js` with the restaurant's approved name, address, phone number, opening hours, and ordering details. Confirm all dish names, prices, photos, delivery areas, fees, and dietary or allergen information with the restaurant owner. Keep `demoMode` enabled until a production backend and payment/order process have been configured and tested.

Never put Supabase service-role keys or other private credentials in client-side files.
