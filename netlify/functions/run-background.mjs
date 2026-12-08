// "-background" suffix = Netlify isse 15 min tak chalne deta hai (202 turant return hota hai).
import { sb, authed } from '../lib/util.mjs';
import { chat } from '../lib/llm.mjs';
import { tools, TOOL_DOCS } from '../lib/tools.mjs';

const MAX_STEPS = 20;

const SYSTEM = `Tu ek autonomous AI agent hai. User ka task poora karna tera kaam hai (coding, research, writing, kuch bhi).
Har reply mein SIRF ek JSON object de, aur kuch nahi:
{"thought": "chhota reasoning", "action": "tool_name", "input": {...}}
Jab task poora ho jaye:
{"thought": "...", "final": "user ke liye final jawab/summary"}
Tools:${TOOL_DOCS}
Rules: coding task mein poora working code write_file se save kar (index.html, style, script jaise alag files). Ek step mein ek hi tool. Galti ho to observation padh ke theek kar. User ki bhasha mein jawab de.`;

const parse = (t) => {
  const m = t.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('JSON nahi mila');
  return JSON.parse(m[0]);
};

export default async (req) => {
  if (!authed(req)) return new Response('unauthorized', { status: 401 });
  const { task_id: taskId } = await req.json();
  const db = sb();
  const { data: task } = await db.from('tasks').select('*').eq('id', taskId).single();
  await db.from('tasks').update({ status: 'running' }).eq('id', taskId);

  const messages = [{ role: 'system', content: SYSTEM }, { role: 'user', content: task.prompt }];
  try {
    for (let n = 1; n <= MAX_STEPS; n++) {
      const { text, provider } = await chat(messages);
      messages.push({ role: 'assistant', content: text });
      let step;
      try { step = parse(text); } catch (e) {
        messages.push({ role: 'user', content: 'Reply valid JSON mein de, format ke hisaab se.' });
        continue;
      }
      if (step.final) {
        await db.from('steps').insert({ task_id: taskId, n, thought: step.thought, action: 'final', provider });
        await db.from('tasks').update({ status: 'done', result: step.final }).eq('id', taskId);
        return;
      }
      let obs;
      try {
        if (!tools[step.action]) throw new Error('Unknown tool: ' + step.action);
        obs = await tools[step.action](step.input || {}, { db, taskId });
      } catch (e) { obs = 'ERROR: ' + e.message; }
      await db.from('steps').insert({ task_id: taskId, n, thought: step.thought, action: step.action, input: step.input, observation: String(obs).slice(0, 2000), provider });
      messages.push({ role: 'user', content: 'Observation: ' + String(obs).slice(0, 6000) });
    }
    await db.from('tasks').update({ status: 'failed', result: `${MAX_STEPS} steps mein poora nahi hua. Task ko chhota karke dobara try karo.` }).eq('id', taskId);
  } catch (e) {
    await db.from('tasks').update({ status: 'failed', result: e.message }).eq('id', taskId);
  }
};
