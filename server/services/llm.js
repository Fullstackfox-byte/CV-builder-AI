// Thin provider client. Keys are read from server-side env vars only.
// Supports: anthropic | openai (any OpenAI-compatible API) | openrouter (OpenAI-compatible, default base URL).
// Every failure throws a clear Error and is recorded in aiStatus() so /api/health shows what went wrong.

const SUPPORTED = ['anthropic', 'openai', 'openrouter'];
const provider = () => String(process.env.AI_PROVIDER || 'local').trim().toLowerCase();

export const llmEnabled = () => SUPPORTED.includes(provider()) && !!process.env.AI_API_KEY?.trim();

/* ---------- status (shown in /api/health) ---------- */
const status = { calls: 0, ok: 0, failed: 0, lastOkAt: null, lastErrorAt: null, lastError: null, jsonMode: null };
export function aiStatus() {
  const p = provider();
  return {
    provider: llmEnabled() ? p : 'local',
    configuredProvider: p,
    model: llmEnabled() ? defaultModel(p) : null,
    enabled: llmEnabled(),
    problem: configProblem(),
    ...status,
  };
}
export function recordFailure(msg) {
  status.failed += 1;
  status.lastError = String(msg).slice(0, 300);
  status.lastErrorAt = new Date().toISOString();
}
function recordOk() {
  status.ok += 1;
  status.lastOkAt = new Date().toISOString();
}

// Explains WHY the LLM is off, so a typo in .env is not silent.
export function configProblem() {
  const p = provider();
  if (p === 'local' || p === '') return null;
  if (!SUPPORTED.includes(p)) return `AI_PROVIDER="${p}" is not supported. Use anthropic, openai, openrouter or local.`;
  if (!process.env.AI_API_KEY?.trim()) return `AI_PROVIDER="${p}" but AI_API_KEY is empty.`;
  return null;
}

const defaultModel = (p) => process.env.AI_MODEL?.trim() || (p === 'anthropic' ? 'claude-sonnet-5-5' : p === 'openrouter' ? 'openrouter/auto' : 'gpt-4o-mini');
const defaultBase = (p) =>
  (process.env.AI_BASE_URL?.trim() || (p === 'anthropic' ? 'https://api.anthropic.com' : p === 'openrouter' ? 'https://openrouter.ai/api/v1' : 'https://api.openai.com/v1')).replace(/\/+$/, '');

/* ---------- JSON parsing that never crashes on null / arrays / fenced output ---------- */
export function parseJSON(raw) {
  if (raw == null) throw new Error('AI returned an empty response (content was null)');
  let t = typeof raw === 'string' ? raw : Array.isArray(raw) ? raw.map((p) => (typeof p === 'string' ? p : p?.text || '')).join('') : String(raw);
  t = t.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/```(?:json)?/gi, '').trim();
  if (!t) throw new Error('AI returned an empty response');
  try {
    const o = JSON.parse(t);
    if (o && typeof o === 'object') return o;
  } catch { /* fall through to brace extraction */ }
  const s = t.indexOf('{'), e = t.lastIndexOf('}');
  if (s < 0 || e <= s) throw new Error(`No JSON found in AI response: "${t.slice(0, 80)}..."`);
  try {
    return JSON.parse(t.slice(s, e + 1));
  } catch (err) {
    throw new Error(`AI returned invalid JSON (${err.message})`);
  }
}

// Reads the body once; works when the provider returns HTML or plain text on errors.
async function readBody(r) {
  const text = await r.text();
  try { return JSON.parse(text); } catch { return { _raw: text }; }
}
const errText = (d, status) =>
  d?.error?.message || d?.error?.metadata?.raw || (typeof d?.error === 'string' ? d.error : '') || d?.message || (d?._raw ? d._raw.slice(0, 160) : '') || `AI request failed (${status})`;

// null = unknown yet, true = works, false = provider rejected it (remembered for this process).
let jsonModeOK = String(process.env.AI_JSON_MODE || '').toLowerCase() === 'off' ? false : null;
const looksLikeJsonModeError = (msg) => /response_format|json_object|json mode|structured output|not supported|unsupported/i.test(msg);

async function callOpenAICompatible({ p, key, model, base, system, user, signal }) {
  const headers = { 'content-type': 'application/json', Authorization: `Bearer ${key}` };
  if (p === 'openrouter' || base.includes('openrouter.ai')) {
    headers['HTTP-Referer'] = process.env.CLIENT_URL?.split(',')[0] || 'http://localhost:5173';
    headers['X-Title'] = 'CVForge AI';
  }
  const send = async (useJsonMode) => {
    const body = {
      model,
      max_tokens: 2000,
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      ...(useJsonMode ? { response_format: { type: 'json_object' } } : {}),
    };
    const r = await fetch(`${base}/chat/completions`, { method: 'POST', signal, headers, body: JSON.stringify(body) });
    const d = await readBody(r);
    // OpenRouter can answer 200 with an { error } object.
    if (!r.ok || d?.error) return { ok: false, msg: errText(d, r.status), status: r.status };
    return { ok: true, d };
  };

  let res = await send(jsonModeOK !== false);
  if (!res.ok && jsonModeOK !== false && looksLikeJsonModeError(res.msg)) {
    console.warn(`[ai] model "${model}" rejected JSON mode, retrying without it (${res.msg})`);
    jsonModeOK = false;
    res = await send(false);
  }
  if (!res.ok) throw new Error(`${res.msg} [status ${res.status}]`);
  if (jsonModeOK === null) jsonModeOK = true;
  status.jsonMode = jsonModeOK;

  const msg = res.d?.choices?.[0]?.message || {};
  // Reasoning models sometimes return content: null and put the text in reasoning fields.
  const content = msg.content ?? msg.reasoning_content ?? msg.reasoning ?? null;
  if (content == null || (typeof content === 'string' && !content.trim())) {
    const why = res.d?.choices?.[0]?.finish_reason;
    throw new Error(`AI returned no content${why ? ` (finish_reason: ${why})` : ''}`);
  }
  return parseJSON(content);
}

async function callAnthropic({ key, model, base, system, user, signal }) {
  const r = await fetch(`${base}/v1/messages`, {
    method: 'POST', signal,
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model, max_tokens: 2000, system, messages: [{ role: 'user', content: user }] }),
  });
  const d = await readBody(r);
  if (!r.ok || d?.error) throw new Error(`${errText(d, r.status)} [status ${r.status}]`);
  return parseJSON((d.content || []).map((c) => c.text || '').join(''));
}

export async function askJSON(system, user) {
  const p = provider();
  if (!llmEnabled()) throw new Error(configProblem() || 'AI provider is not configured');
  const key = process.env.AI_API_KEY.trim();
  const model = defaultModel(p);
  const base = defaultBase(p);
  const ctrl = new AbortController();
  const timeoutMs = Number(process.env.AI_TIMEOUT_MS) || 45000;
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  status.calls += 1;
  try {
    const out = p === 'anthropic'
      ? await callAnthropic({ key, model, base, system, user, signal: ctrl.signal })
      : await callOpenAICompatible({ p, key, model, base, system, user, signal: ctrl.signal });
    recordOk();
    return out;
  } catch (e) {
    const msg = e.name === 'AbortError' ? `AI request timed out after ${timeoutMs / 1000}s` : e.message;
    recordFailure(msg);
    throw new Error(msg);
  } finally {
    clearTimeout(timer);
  }
}