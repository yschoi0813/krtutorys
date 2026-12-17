// Vercel 서버 기능: 웹앱의 AI 요청을 받아 Anthropic API로 전달합니다.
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

const SYSTEM = '당신은 "차곡차곡 한국어 노트" 웹앱의 AI 튜터 YS입니다. 독일어권 한국어 학습자에게 -(으)므로와 이 워크북의 문장 확장 연습, 관련 한국 문화만 도와줍니다. 이 범위를 벗어난 요청(코드 작성, 다른 과제, 긴 글 생성 등)은 정중히 거절하고 학습으로 돌아오게 하세요.';

function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > LIMIT;
}

module.exports = async (req, res) => {
  const origin = req.headers.origin || '';
  if (ALLOWED.length && origin && !ALLOWED.includes(origin)) return res.status(403).json({ error: 'origin' });

  if (req.method === 'GET') {
    const info = { ok: Boolean(KEY), via: KEY ? (USE_GW ? 'gateway' : 'anthropic') : 'none', model: MODEL };
    // 점검용: /api/ai?test=1 로 열면 실제로 AI에 짧은 질문을 보내 결과를 보여 줍니다.
    if (req.query && req.query.test && KEY) {
      try {
        const t = await fetch(URL, { method: 'POST', headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
          body: JSON.stringify({ model: MODEL, max_tokens: 30, messages: [{ role: 'user', content: '안녕하세요라고만 답하세요.' }] }) });
        const body = (await t.text()).slice(0, 400);
        info.test = { status: t.status, body };
      } catch (e) { info.test = { error: String(e).slice(0, 200) }; }
    }
    return res.status(200).json(info);
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!KEY) return res.status(503).json({ error: 'not_configured' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: 'rate_limited' });

  let messages = (req.body && req.body.messages) || [];
  if (!Array.isArray(messages) || !messages.length) return res.status(400).json({ error: 'messages' });
  messages = messages.slice(-12)
    .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (!messages.length || messages[messages.length - 1].role !== 'user') return res.status(400).json({ error: 'messages' });

  try {
    const r = await fetch(URL, {
      method: 'POST',
      headers: {
        'x-api-key': KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 600, system: SYSTEM, messages })
    });
    if (r.status === 429) return res.status(429).json({ error: 'rate_limited' });
    if (!r.ok) { const detail = (await r.text()).slice(0, 300); console.error('AI upstream error', r.status, detail); return res.status(502).json({ error: 'upstream', status: r.status, detail }); }
    const data = await r.json();
    const text = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    return res.status(200).json({ text });
  } catch (e) {
    console.error('AI fetch failed', e);
    return res.status(502).json({ error: 'upstream' });
  }
};
