import { createClient } from '@supabase/supabase-js';

export const sb = () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Server config missing: SUPABASE_URL aur SUPABASE_SERVICE_KEY (service_role key) Netlify env vars mein set karo.');
  }
  return createClient(url, key, { auth: { persistSession: false } });
};

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

export const authed = (req) =>
  !!process.env.APP_PASSWORD && req.headers.get('x-app-password') === process.env.APP_PASSWORD;
