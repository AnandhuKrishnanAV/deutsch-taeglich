// Pass-through to Groq's free API. The key comes from the user's own phone with each
// request and is never stored here. Only chat completions and speech-to-text are allowed.
export const config = { runtime: 'edge' };

const BASE = 'https://api.groq.com/openai/v1/';
const json = (obj, status) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default async function handler(req) {
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  const key = req.headers.get('x-groq-key') || '';
  if (!/^gsk_[A-Za-z0-9_-]{20,}$/.test(key)) return json({ error: { message: 'Missing or malformed Groq key' } }, 401);
  const op = new URL(req.url).searchParams.get('op');
  let upstream;
  try {
    if (op === 'chat') {
      const body = await req.text();
      if (body.length > 200000) return json({ error: 'too_large' }, 413);
      upstream = await fetch(BASE + 'chat/completions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body,
      });
    } else if (op === 'stt') {
      const form = await req.formData();
      const file = form.get('file');
      if (!file || typeof file === 'string' || file.size > 20 * 1024 * 1024) return json({ error: 'bad_audio' }, 400);
      upstream = await fetch(BASE + 'audio/transcriptions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + key },
        body: form,
      });
    } else {
      return json({ error: 'unknown_op' }, 400);
    }
  } catch (e) {
    return json({ error: 'upstream_unreachable' }, 502);
  }
  return new Response(upstream.body, {
    status: upstream.status,
    headers: { 'Content-Type': upstream.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store' },
  });
}
