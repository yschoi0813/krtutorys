// Vercel 서버 기능: 웹앱의 AI 요청을 받아 AI Gateway(또는 Anthropic API)로 전달합니다.
// 키는 Vercel 환경 변수에만 저장하세요 (코드에 쓰지 마세요).
//  - Vercel AI Gateway 키(vck_...)  → AI_GATEWAY_API_KEY
//  - Anthropic 키(sk-ant-...)       → ANTHROPIC_API_KEY

const GW_KEY = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN;
const ANT_KEY = process.env.ANTHROPIC_API_KEY;
const USE_GW = Boolean(process.env.AI_GATEWAY_API_KEY || (!ANT_KEY && process.env.VERCEL_OIDC_TOKEN));
const KEY = USE_GW ? GW_KEY : ANT_KEY;
const URL = USE_GW ? 'https://ai-gateway.vercel.sh/v1/messages' : 'https://api.anthropic.com/v1/messages';
const MODEL = process.env.AI_MODEL || (USE_GW ? 'anthropic/claude-haiku-5.5' : 'claude-haiku-5-5');
const ALLOWED = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
const LIMIT = Number(process.env.RATE_LIMIT || 30);      // IP당 허용 요청 수
const WINDOW_MS = 10 * 60 * 1000;                         // 10분
const hits = new Map();

const SYSTEM = '당신은 "차곡차곡 한국어 노트" 웹앱의 AI 튜터 YS입니다. 외국인 한국어 학습자에게 이 웹앱의 한국어 문법 연습(문법 설명, 문장 확장)과 관련 한국 문화만 도와줍니다. 이 범위를 벗어난 요청(코드 작성, 다른 과제, 긴 글 생성 등)은 정중히 거절하고 학습으로 돌아오게 하세요. 생각 과정은 쓰지 말고 바로 답하세요.';

function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > LIMIT;
}

// 빈 메시지를 빼고, 같은 역할이 연속되면 하나로 합칩니다.
function clean(list) {
  const out = [];
  for (const m of list.slice(-12)) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') continue;
    const content = m.content.trim().slice(0, 4000);
    if (!content) continue;
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += '\n\n' + content;
    else out.push({ role: m.role, content });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  return out;
}

async function callModel(messages, noThinkingParam) {
  const body = { model: MODEL, max_tokens: 1024, system: SYSTEM, messages };
  if (!noThinkingParam) body.thinking = { type: 'disabled' };   // 생각 과정에 토큰을 쓰지 않게 함
  return fetch(URL, {
    method: 'POST',
    headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
}

module.exports = async (req, res) => {
  const origin = req.headers.origin || '';
  if (ALLOWED.length && origin && !ALLOWED.includes(origin)) return res.status(403).json({ error: 'origin' });

  if (req.method === 'GET') return res.status(200).json({ ok: Boolean(KEY) });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!KEY) return res.status(503).json({ error: 'not_configured' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: 'rate_limited' });

  const messages = clean((req.body && req.body.messages) || []);
  if (!messages.length || messages[messages.length - 1].role !== 'user') return res.status(400).json({ error: 'messages' });

  try {
    let r = await callModel(messages, false);
    if (r.status === 400) {                     // thinking 설정을 받지 않는 모델이면 설정 없이 다시 시도
      const t = await r.text();
      if (/thinking/i.test(t)) r = await callModel(messages, true);
      else { console.error('AI upstream error', 400, t.slice(0, 300)); return res.status(502).json({ error: 'upstream', status: 400, detail: t.slice(0, 300) }); }
    }
    if (r.status === 429) return res.status(429).json({ error: 'rate_limited' });
    if (!r.ok) { const detail = (await r.text()).slice(0, 300); console.error('AI upstream error', r.status, detail); return res.status(502).json({ error: 'upstream', status: r.status, detail }); }
    const data = await r.json();
    const text = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('').trim();
    if (!text) { console.error('AI empty answer', data.stop_reason); return res.status(502).json({ error: 'empty', stop: data.stop_reason }); }
    return res.status(200).json({ text });
  } catch (e) {
    console.error('AI fetch failed', e);
    return res.status(502).json({ error: 'upstream' });
  }
};
