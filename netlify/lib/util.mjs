import { createClient } from '@supabase/supabase-js';

export const sb = () =>
  createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, {
    auth: { persistSession: false },
  });

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

export const authed = (req) =>
  !!process.env.APP_PASSWORD && req.headers.get('x-app-password') === process.env.APP_PASSWORD;
