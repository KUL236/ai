import { sb, json, authed } from '../lib/util.mjs';

export default async (req) => {
  try {
    return await handle(req);
  } catch (e) {
    console.error(e);
    return json({ error: e.message || 'Server error' }, 500);
  }
};

async function handle(req) {
  if (!authed(req)) return json({ error: 'Password galat hai' }, 401);
  const db = sb();
  const url = new URL(req.url);

  if (req.method === 'POST') {
    const { task } = await req.json();
    if (!task?.trim()) return json({ error: 'Task khaali hai' }, 400);
    const { data, error } = await db.from('tasks').insert({ prompt: task.trim() }).select().single();
    if (error) return json({ error: error.message }, 500);
    await fetch(`${url.origin}/.netlify/functions/run-background`, {
      method: 'POST',
      headers: { 'x-app-password': req.headers.get('x-app-password') },
      body: JSON.stringify({ task_id: data.id }),
    });
    return json({ id: data.id });
  }

  const id = url.searchParams.get('id');
  if (!id) {
    const { data } = await db.from('tasks').select('id,prompt,status,created_at').order('created_at', { ascending: false }).limit(20);
    return json({ tasks: data });
  }
  const [t, s, f] = await Promise.all([
    db.from('tasks').select('*').eq('id', id).single(),
    db.from('steps').select('*').eq('task_id', id).order('n'),
    db.from('files').select('path,content').eq('task_id', id).order('path'),
  ]);
  return json({ task: t.data, steps: s.data, files: f.data });
}
