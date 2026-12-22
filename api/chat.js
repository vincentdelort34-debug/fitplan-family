import { callClaude } from './_lib/ai.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('[chat] ANTHROPIC_API_KEY manquante');
    return res.status(500).json({ error: 'Configuration serveur manquante (ANTHROPIC_API_KEY)' });
  }

  const { messages, system, max_tokens } = req.body || {};

  try {
    const r = await callClaude({ messages, system, max_tokens });
    if (!r.ok) return res.status(502).json({ error: 'Erreur API Anthropic', detail: r.detail, model: r.model });
    return res.status(200).json(r.data);
  } catch (error) {
    console.error('[chat] Exception: ' + error.message);
    return res.status(500).json({ error: error.message });
  }
}
