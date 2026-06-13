# LeadStream Pro

Marketing landing page for LeadStream Pro — a lead generation agency serving home-service businesses.

Built with **Vite + vanilla JS**. Lightweight, fast, deployment-ready.

## Sections

- **Hero** — "Stop Wasting Money on Ads. Start Getting Paid Leads."
- **Problem/Solution** — Side-by-side comparison
- **Target Customers** — Plumbers, Electricians, Roofers, HVAC, Painters, more
- **How It Works** — 3-step process
- **Pricing** — 3 tiers (Starter $1k, Growth $2.5k, Scaled $5k) with Stripe checkout
- **CTA/Contact** — "Get Your First 3 Leads Free" lead capture form

## Deploy to Render

1. Push this repo to GitHub
2. In Render Dashboard → New Static Site → Connect your GitHub repo
3. Render auto-detects the `render.yaml` blueprint, OR manually configure:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
   - **Node Version:** 20
4. That's it — deploy is automatic on every push

## Local Development

```bash
npm install
npm run dev      # dev server on localhost:5173
npm run build    # production build → dist/
npm run preview  # preview built site on localhost:3000
```

## Stripe Integration

Pricing buttons link directly to live Stripe checkout pages:
- Starter: https://buy.stripe.com/dRmdR9g0fblna5edo98N200
- Growth: https://buy.stripe.com/28EaEXeWbcpr3GQabX8N201
- Scaled: https://buy.stripe.com/cNi9AT9BRdtva5e2Jv8N202