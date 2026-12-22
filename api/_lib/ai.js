// Modèle IA + appel Anthropic, utilisés par api/chat.js.
const DEFAULT_MODEL = 'claude-sonnet-5-6';

// Un ancien modèle resté dans ANTHROPIC_MODEL ne doit plus casser l'IA.
const RETIRED = /^claude-(?:[123]|instant|(?:sonnet|opus)-4(?:-[0-5])?(?:-\d{8})?$)/;

export function resolveModel() {
  const m = (process.env.ANTHROPIC_MODEL || '').trim();
  return !m || RETIRED.test(m) ? DEFAULT_MODEL : m;
}

export async function callClaude({ messages, system, max_tokens }) {
  const model = resolveModel();
  const wanted = Math.min(Math.max(parseInt(max_tokens) || 1000, 1), 4000);
  const body = {
    model,
    // La réflexion du modèle compte dans max_tokens : on garde une marge.
    max_tokens: wanted + 3000,
    system: system || undefined,
    messages
  };
  if (/^claude-sonnet-5-6/.test(model)) body.output_config = { effort: 'low' };
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify(body)
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data || data.type === 'error') {
    const detail = data?.error?.message || ('HTTP ' + response.status);
    console.error('[ia] Erreur API Anthropic (model=' + model + '): ' + detail);
    return { ok: false, detail, model };
  }
  // Les écrans attendent du texte : on retire les blocs de réflexion.
  data.content = (data.content || []).filter(b => b.type === 'text');
  return { ok: true, data, model };
}
