// Stack & Prop's card and record for the Picks tab (Tommy, 7 Dec 2026: "make sure all info goes right to the tommy").
// The Stack & Prop site sits behind Vercel deployment protection, so this function holds the automation bypass and
// proxies its read-only /api/card feed. The app never sees the bypass. verify_jwt stays on: only a signed-in user gets here.
// Secrets: SP_SITE_URL (e.g. https://stack-and-prop-bytommynewman.vercel.app), SP_BYPASS (Vercel "Protection Bypass for Automation").
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const site = Deno.env.get('SP_SITE_URL');
  const bypass = Deno.env.get('SP_BYPASS');
  if (!site || !bypass) return json({ error: 'not_configured' }, 503);
  let nights = 3;
  try {
    const body = await req.json();
    if (typeof body?.nights === 'number') nights = Math.min(7, Math.max(1, Math.round(body.nights)));
  } catch {
    // no body: defaults
  }
  try {
    const res = await fetch(`${site.replace(/\/$/, '')}/api/card?nights=${nights}`, {
      headers: { 'x-vercel-protection-bypass': bypass, accept: 'application/json' },
    });
    if (!res.ok) return json({ error: `site_${res.status}` }, 502);
    return json(await res.json());
  } catch {
    return json({ error: 'site_unreachable' }, 502);
  }
});
