# Picks tab (Stack & Prop)

The Invest section's Picks tab shows Stack & Prop's latest card (best bets first) and its tracked record. It reads the
Stack & Prop site's `/api/card` through the `stack-prop` edge function, because the site sits behind Vercel deployment
protection. One-time setup:

1. Vercel, project `stack-and-prop`: Settings > Deployment Protection > Protection Bypass for Automation > Add. Copy the secret.
2. From this repo, with the Supabase CLI linked to the Tommy project:

       supabase secrets set SP_SITE_URL=https://stack-and-prop-bytommynewman.vercel.app SP_BYPASS=<the secret from step 1>
       supabase functions deploy stack-prop

The function keeps `verify_jwt` on, so only a signed-in user can read it, and the bypass never reaches the app.
Until both secrets are set the tab says which one is missing.
