/**
 * Same-origin ESPN scoreboard proxy — avoids browser CORS.
 * GET /api/espn-scoreboard?dates=20260918
 * GET /api/espn-scoreboard?seasontype=3
 * groups: 80=FBS, 81=FCS, omit or empty for open board
 * seasontype: 2=regular, 3=postseason/bowls
 */
module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });

  const sport = req.query.sport === 'nfl' ? 'nfl' : 'college-football';
  const dates = String(req.query.dates || '').replace(/[^0-9-]/g, '');
  const groups = String(req.query.groups || '').replace(/[^0-9]/g, '');
  const seasontype = String(req.query.seasontype || '').replace(/[^0-9]/g, '');
  const path = sport === 'nfl'
    ? `football/nfl/scoreboard?limit=100`
    : `football/college-football/scoreboard?limit=500${groups ? `&groups=${groups}` : ''}`;
  const url = `https://site.api.espn.com/apis/site/v2/sports/${path}${dates ? `&dates=${dates}` : ''}${seasontype ? `&seasontype=${seasontype}` : ''}`;

  try {
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    const text = await r.text();
    res.setHeader('Content-Type', 'application/json');
    res.status(r.ok ? 200 : r.status).send(text);
  } catch (e) {
    res.status(502).json({ error: 'ESPN proxy failed', detail: e.message || String(e) });
  }
};
