// Multi-provider router: upar se neeche try karta hai, fail/rate-limit pe agle pe jaata hai.
const providers = () => [
  { name: 'groq', key: process.env.GROQ_API_KEY, url: 'https://api.groq.com/openai/v1/chat/completions', model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile' },
  { name: 'gemini', key: process.env.GEMINI_API_KEY, url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', model: process.env.GEMINI_MODEL || 'gemini-2.0-flash' },
  { name: 'openrouter', key: process.env.OPENROUTER_API_KEY || process.env.OPEN_ROUTER_API_KEY, url: 'https://openrouter.ai/api/v1/chat/completions', model: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free' },
  { name: 'mistral', key: process.env.MISTRAL_API_KEY || process.env.MISTRALAI_API_KEY, url: 'https://api.mistral.ai/v1/chat/completions', model: process.env.MISTRAL_MODEL || 'mistral-small-latest' },
  { name: 'cohere', key: process.env.COHERE_API_KEY, url: 'https://api.cohere.ai/compatibility/v1/chat/completions', model: process.env.COHERE_MODEL || 'command-r-plus' },
];

export async function chat(messages) {
  const errors = [];
  for (const p of providers()) {
    if (!p.key) continue;
    try {
      const r = await fetch(p.url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${p.key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: p.model, messages, temperature: 0.2 }),
      });
      if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 150)}`);
      const j = await r.json();
      const text = j.choices?.[0]?.message?.content;
      if (!text) throw new Error('empty response');
      return { text, provider: p.name };
    } catch (e) {
      errors.push(`${p.name}: ${e.message}`);
    }
  }
  throw new Error('Saare providers fail hue -> ' + errors.join(' | '));
}
