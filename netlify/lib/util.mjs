import { createClient } from '@supabase/supabase-js';

export const sb = () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Server config missing: SUPABASE_URL aur SUPABASE_SERVICE_KEY (service_role key) Netlify env vars mein set karo.');
  }
  // Galti se anon/publishable key daal di ho to saaf error do (warna "permission denied for table tasks" aata hai)
  if (key.startsWith('sb_publishable_') || jwtRole(key) === 'anon') {
    throw new Error('SUPABASE_SERVICE_KEY mein anon/publishable key hai. Supabase > Project Settings > API Keys se service_role (ya sb_secret_...) key daalo.');
  }
  return createClient(url, key, { auth: { persistSession: false } });
};

function jwtRole(key) {
  try { return JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role; } catch { return null; }
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

export const authed = (req) =>
  !!process.env.APP_PASSWORD && req.headers.get('x-app-password') === process.env.APP_PASSWORD;
