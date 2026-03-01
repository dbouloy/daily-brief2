import Anthropic from "@anthropic-ai/sdk";

// Increase Vercel function timeout (60s on Hobby, 300s on Pro)
export const config = { maxDuration: 60 };

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const BRIEF_CSS = `
  :root {
    --bg: #0d0f14; --card: #13161e; --border: #1f2330;
    --accent: #e8c566; --red: #e05c5c; --blue: #5b9cf6;
    --green: #56c98d; --purple: #a27cf6; --text: #d6dae8;
    --muted: #6b7280; --white: #f1f3f9;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: var(--bg); color: var(--text); font-family: 'Segoe UI', system-ui, sans-serif; font-size: 15px; line-height: 1.65; padding: 24px 16px 48px; }
  .container { max-width: 820px; margin: 0 auto; }
  .masthead { border-bottom: 1px solid var(--border); padding-bottom: 18px; margin-bottom: 28px; }
  .masthead-top { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 8px; }
  .logo { font-size: 22px; font-weight: 800; color: var(--white); }
  .logo span { color: var(--accent); }
  .dateline { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; }
  .hbanner { margin-top: 14px; background: #1a0f0f; border: 1px solid #3a1515; border-left: 4px solid var(--red); border-radius: 6px; padding: 12px 16px; }
  .hbanner p { font-size: 12px; color: #e07070; text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700; margin-bottom: 4px; }
  .hbanner h2 { font-size: 16px; color: var(--white); font-weight: 700; line-height: 1.4; }
  .section { margin-bottom: 28px; }
  .sec-hdr { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid var(--border); }
  .sec-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.4px; color: var(--muted); }
  .badge { font-size: 10px; padding: 2px 8px; border-radius: 20px; font-weight: 700; text-transform: uppercase; }
  .br { background: #3a1515; color: var(--red); }
  .by { background: #2a2010; color: var(--accent); }
  .bb { background: #101828; color: var(--blue); }
  .bg2 { background: #0d2018; color: var(--green); }
  .bp { background: #1a1228; color: var(--purple); }
  .card { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 14px 16px; margin-bottom: 10px; }
  .clabel { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
  ul.bl { list-style: none; }
  ul.bl li { padding: 5px 0 5px 18px; position: relative; border-bottom: 1px solid var(--border); font-size: 14px; }
  ul.bl li:last-child { border-bottom: none; }
  ul.bl li::before { content: "›"; position: absolute; left: 0; color: var(--accent); font-weight: 700; }
  .src { font-size: 11px; color: var(--muted); font-style: italic; }
  .g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  @media(max-width:560px){.g2{grid-template-columns:1fr;}}
  .mstrip { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
  .mtile { flex: 1 1 140px; background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 10px 14px; }
  .ticker { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 2px; }
  .mval { font-size: 18px; font-weight: 700; color: var(--white); }
  .mchg { font-size: 12px; font-weight: 600; }
  .up { color: var(--green); } .dn { color: var(--red); } .neu { color: var(--accent); }
  .orow { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--border); }
  .orow:last-child { border-bottom: none; }
  .opct { font-size: 15px; font-weight: 800; min-width: 46px; text-align: right; }
  .obar { flex: 1; background: #1a1d26; border-radius: 4px; height: 6px; }
  .obar div { height: 6px; border-radius: 4px; }
  .fc { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 14px 16px; }
  .fc h4 { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); margin-bottom: 8px; }
  .fc p { font-size: 14px; line-height: 1.6; }
  .wbig { font-size: 22px; font-weight: 800; color: var(--accent); }
  .wph { font-size: 12px; color: var(--muted); }
  .wpos { font-size: 11px; color: var(--purple); text-transform: uppercase; letter-spacing: 0.8px; margin: 4px 0 8px; }
  .refresh-bar { position: fixed; bottom: 20px; right: 20px; }
  .refresh-btn { background: var(--accent); color: #0d0f14; border: none; padding: 10px 20px; border-radius: 8px; font-weight: 700; font-size: 13px; cursor: pointer; box-shadow: 0 4px 20px rgba(232,197,102,0.3); transition: opacity 0.2s; }
  .refresh-btn:hover { opacity: 0.85; }
  footer { text-align: center; font-size: 11px; color: var(--muted); margin-top: 36px; padding-top: 16px; border-top: 1px solid var(--border); }
`;

function buildPrompt(dateStr) {
  return `Today is ${dateStr}. You are generating a daily news brief web page.

IMPORTANT INSTRUCTIONS:
- Use the web_search tool MULTIPLE TIMES to gather fresh, current information before writing
- Search for: world news today, US military defense news, stock market update, Kalshi prediction markets, Apple tech news
- After gathering information, return ONLY raw HTML — no markdown, no code fences, no explanations
- The HTML must start with <!DOCTYPE html> and be a complete, self-contained page
- Use EXACTLY the CSS classes and structure described below

REQUIRED HTML STRUCTURE to use (copy this skeleton and fill in content):

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Daily Brief — ${dateStr}</title>
<style>
${BRIEF_CSS}
</style>
</head>
<body>
<div class="container">

  <!-- MASTHEAD -->
  <div class="masthead">
    <div class="masthead-top">
      <div class="logo">THE <span>DAILY BRIEF</span></div>
      <div class="dateline">[DAY] · ${dateStr} · Non-Partisan Edition</div>
    </div>
    <div class="hbanner">
      <p>Top Story</p>
      <h2>[ONE SENTENCE SUMMARY OF THE BIGGEST STORY TODAY]</h2>
    </div>
  </div>

  <!-- WORLD NEWS -->
  <div class="section">
    <div class="sec-hdr"><span>🌍</span><span class="sec-title">World News</span><span class="badge br">Top Stories</span></div>
    <div class="card">
      <ul class="bl">
        [5-8 bullet items. Each: <li>[story]. <span class="src">Source: Reuters/CNN/etc</span></li>]
      </ul>
    </div>
  </div>

  <!-- DEFENSE -->
  <div class="section">
    <div class="sec-hdr"><span>🛡️</span><span class="sec-title">Defense & Military</span><span class="badge br">Updates</span></div>
    <div class="card">
      <ul class="bl">
        [3-5 defense/military bullets with sources]
      </ul>
    </div>
  </div>

  <!-- MARKETS -->
  <div class="section">
    <div class="sec-hdr"><span>📊</span><span class="sec-title">Markets</span><span class="badge by">Live Data</span></div>
    <div class="mstrip">
      [4 market tiles: S&P 500, Nasdaq, Oil (Brent), Gold — use class mval for value, mchg up/dn/neu for change]
    </div>
    <div class="card">
      <ul class="bl">
        [3-5 market/economic bullets with sources]
      </ul>
    </div>
  </div>

  <!-- KALSHI -->
  <div class="section">
    <div class="sec-hdr"><span>🎰</span><span class="sec-title">Kalshi & Prediction Markets</span><span class="badge bp">Odds</span></div>
    <div class="card">
      <div class="clabel" style="color:var(--purple)">Notable Markets</div>
      [3 odds rows using .orow > .opct + .obar > div with inline width% and background color]
      [Plus a note about notable market volume or trends]
    </div>
  </div>

  <!-- TECH -->
  <div class="section">
    <div class="sec-hdr"><span>💻</span><span class="sec-title">Tech</span><span class="badge bb">Updates</span></div>
    <div class="card">
      <ul class="bl">
        [4-5 tech bullets, ALWAYS include one Apple item, with sources]
      </ul>
    </div>
  </div>

  <!-- FUN -->
  <div class="section">
    <div class="sec-hdr"><span>🎉</span><span class="sec-title">Trivia · Dad Joke · Word of the Day</span><span class="badge bg2">Daily Extras</span></div>
    <div class="g2">
      <div class="fc"><h4>🧠 Trivia Fact</h4><p>[Interesting fact related to today's news]</p></div>
      <div class="fc"><h4>😂 Dad Joke</h4><p>[A punny dad joke]</p></div>
    </div>
    <div class="fc" style="margin-top:10px">
      <h4>📖 Word of the Day</h4>
      <div class="wbig">[WORD]</div>
      <div class="wph">[phonetic]</div>
      <div class="wpos">Noun/Verb/Adj</div>
      <p><strong>Definition:</strong> [definition]</p>
      <p style="margin-top:8px;color:var(--muted);font-size:13px;"><em>"[Example sentence using today's news context]"</em></p>
    </div>
  </div>

  <div class="refresh-bar">
    <button class="refresh-btn" onclick="window.location.reload()">↻ Refresh Brief</button>
  </div>

  <footer>
    <p>THE DAILY BRIEF · ${dateStr}</p>
    <p style="margin-top:4px;">Sources cited inline above · Generated by Claude AI + Live Web Search</p>
    <p style="margin-top:6px;">Non-partisan · Refreshes every hour · Last generated: [CURRENT TIME]</p>
  </footer>

</div>
</body>
</html>

Now search for current news and fill in every [PLACEHOLDER] with real, sourced information. Return ONLY the complete HTML — nothing else.`;
}

export default async function handler(req, res) {
  // Cache at Vercel's CDN edge: fresh for 1 hour, serve stale for 24h while revalidating
  res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
  res.setHeader("Content-Type", "text/html");

  try {
    const dateStr = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const response = await client.messages.create(
      {
        model: "claude-sonnet-4-6",
        max_tokens: 8000,
        tools: [
          {
            type: "web_search_20250305",
            name: "web_search",
          },
        ],
        messages: [
          {
            role: "user",
            content: buildPrompt(dateStr),
          },
        ],
      },
      {
        headers: { "anthropic-beta": "web-search-2025-03-05" },
      }
    );

    // Extract the final text block (Claude's HTML output)
    const htmlBlock = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");

    // Strip markdown fences if Claude accidentally added them
    const html = htmlBlock
      .replace(/^```html\n?/i, "")
      .replace(/\n?```$/i, "")
      .trim();

    res.send(html);
  } catch (err) {
    console.error("Brief generation error:", err);
    // Friendly error page using same dark theme
    res.send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>Daily Brief — Error</title>
  <style>
    body { background: #0d0f14; color: #d6dae8; font-family: 'Segoe UI', sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .box { background: #13161e; border: 1px solid #1f2330; border-left: 4px solid #e05c5c; border-radius: 8px; padding: 32px; max-width: 480px; text-align: center; }
    h2 { color: #e05c5c; margin-bottom: 12px; }
    p { color: #6b7280; font-size: 14px; line-height: 1.6; }
    button { margin-top: 20px; background: #e8c566; color: #0d0f14; border: none; padding: 10px 24px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 14px; }
  </style>
</head>
<body>
  <div class="box">
    <h2>Brief Generation Failed</h2>
    <p>The AI couldn't generate today's brief. This is usually a timeout or API issue. Try refreshing — it often works on the second try.</p>
    <p style="margin-top:8px;font-size:12px;color:#3a3f55;">Error: ${err.message}</p>
    <button onclick="window.location.reload()">↻ Try Again</button>
  </div>
</body>
</html>`);
  }
}
