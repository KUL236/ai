const strip = (h) =>
  h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
   .replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&amp;|&quot;|&#x27;/g, ' ').replace(/\s+/g, ' ').trim();

export const TOOL_DOCS = `
web_search {"query": "..."}            -> top web results (title, url, snippet)
fetch_url {"url": "https://..."}       -> page ka text
write_file {"path": "a/b.html", "content": "..."} -> file banao/overwrite karo (project files yahin save hoti hain)
read_file {"path": "..."}              -> file padho
list_files {}                          -> saari files ki list`;

export const tools = {
  async web_search({ query }) {
    const r = await fetch('https://html.duckduckgo.com/html/?q=' + encodeURIComponent(query), { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const html = await r.text();
    const out = [];
    const re = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;
    let m;
    while ((m = re.exec(html)) && out.length < 6) {
      let url = m[1];
      const u = url.match(/uddg=([^&]+)/);
      if (u) url = decodeURIComponent(u[1]);
      out.push(`${strip(m[2])}\n${url}\n${strip(m[3])}`);
    }
    return out.join('\n\n') || 'Koi result nahi mila.';
  },
  async fetch_url({ url }) {
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    return strip(await r.text()).slice(0, 6000);
  },
  async write_file({ path, content }, { db, taskId }) {
    const { error } = await db.from('files').upsert({ task_id: taskId, path, content: String(content), updated_at: new Date().toISOString() }, { onConflict: 'task_id,path' });
    if (error) throw new Error(error.message);
    return `Saved ${path} (${String(content).length} chars)`;
  },
  async read_file({ path }, { db, taskId }) {
    const { data } = await db.from('files').select('content').eq('task_id', taskId).eq('path', path).maybeSingle();
    return data ? data.content.slice(0, 8000) : 'File nahi mili.';
  },
  async list_files(_, { db, taskId }) {
    const { data } = await db.from('files').select('path').eq('task_id', taskId);
    return (data || []).map((f) => f.path).join('\n') || 'Abhi koi file nahi.';
  },
};
