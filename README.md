# AI Agent (Netlify + Supabase)

1. Supabase: SQL Editor mein `supabase/schema.sql` run karo. Project Settings > API se URL aur service_role key lo.
2. Is folder ko GitHub repo mein push karo.
3. Netlify: Add new site > Import from Git. Build settings default (netlify.toml se aayengi).
4. Site settings > Environment variables mein `.env.example` ke saare keys (NAYI keys) daalo, `APP_PASSWORD` apna choose karo.
5. Deploy. Site kholo, password daalo, task likho.

Models ke naam badalne ho to `GROQ_MODEL`, `GEMINI_MODEL` etc. env vars set karo.
