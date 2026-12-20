# Gem checkout setup

Gem purchases are disabled until Stripe is configured. Set these environment variables on the backend:

- STRIPE_SECRET_KEY: Stripe secret key (start with test mode)
- STRIPE_WEBHOOK_SECRET: signing secret for the /gems/webhook endpoint
- STRIPE_GEM_PRICE_ID: one-time Stripe Price ID for the 100-gem pack
- PUBLIC_FRONTEND_URL: frontend origin, e.g. https://blockquest-nexus.netlify.app

Configure the webhook for checkout.session.completed and checkout.session.async_payment_succeeded. Test in Stripe test mode before enabling live keys. Gems are credited only after a verified paid webhook. The same checkout session can be credited only once. No card details are stored by BlockQuest.

Players can also earn one gem per five levels when claiming level rewards. Premium equipment uses gems, while regular equipment uses coins.
