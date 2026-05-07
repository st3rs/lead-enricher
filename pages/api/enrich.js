export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { condo_name, unit_no, floor, district } = req.body;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        system: 'You search Thai property sites and return ONLY valid JSON. No markdown, no explanation.',
        messages: [{
          role: 'user',
          content: `Search Thai property websites for: ${condo_name} (Unit ${unit_no}, Floor ${floor}, ${district}). Find owner phone numbers and LINE IDs on: ddproperty.com, kaidee.com, hipflat.co.th, fazwaz.com, livinginsider.com, facebook. Return ONLY this JSON: { "phones": [], "line_ids": [], "summary": "" }`,
        }],
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
      }),
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: `Upstream error ${response.status}` });
    }

    const data = await response.json();
    const text = data.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
    const cleaned = text.replace(/```json|```/g, '').trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      return res.status(200).json(JSON.parse(jsonMatch[0]));
    }

    return res.status(200).json({ phones: [], line_ids: [], summary: 'No data found' });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
