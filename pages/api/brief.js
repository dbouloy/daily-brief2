import Anthropic from "@anthropic-ai/sdk";

export const config = { maxDuration: 60 };

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// All styling lives here in code — NOT in the prompt (saves ~8k tokens)
const CSS = `
  :root { --bg:#0d0f14;--card:#13161e;--border:#1f2330;--accent:#e8c566;--red:#e05c5c;--blue:#5b9cf6;--green:#56c98d;--purple:#a27cf6;--text:#d6dae8;--muted:#6b7280;--white:#f1f3f9; }
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:var(--bg);color:var(--text);font-family:'Segoe UI',system-ui,sans-serif;font-size:15px;line-height:1.65;padding:24px 16px 48px;}
  .container{max-width:820px;margin:0 auto;}
  .masthead{border-bottom:1px solid var(--border);padding-bottom:18px;margin-bottom:28px;}
  .masthead-top{display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:8px;}
  .logo{font-size:22px;font-weight:800;color:var(--white);}
  .logo span{color:var(--accent);}
  .dateline{font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:1px;}
  .hbanner{margin-top:14px;background:#1a0f0f;border:1px solid #3a1515;border-left:4px solid var(--red);border-radius:6px;padding:12px 16px;}
  .hbanner p{font-size:12px;color:#e07070;text-transform:uppercase;letter-spacing:.8px;font-weight:700;margin-bottom:4px;}
  .hbanner h2{font-size:16px;color:var(--white);font-weight:700;line-height:1.4;}
  .section{margin-bottom:28px;}
  .sec-hdr{display:flex;align-items:center;gap:10px;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid var(--border);}
  .sec-title{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.4px;color:var(--muted);}
  .badge{font-size:10px;padding:2px 8px;border-radius:20px;font-weight:700;text-transform:uppercase;}
  .br{background:#3a1515;color:var(--red);} .by{background:#2a2010;color:var(--accent);} .bb{background:#101828;color:var(--blue);} .bg2{background:#0d2018;color:var(--green);} .bp{background:#1a1228;color:var(--purple);}
  .card{background:var(--card);border:1px solid var(--border);border-radius:8px;padding:14px 16px;margin-bottom:10px;}
  .clabel{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;}
  ul.bl{list-style:none;}
  ul.bl li{padding:5px 0 5px 18px;position:relative;border-bottom:1px solid var(--border);font-size:14px;}
  ul.bl li:last-child{border-bottom:none;}
  ul.bl li::before{content:"›";position:absolute;left:0;color:var(--accent);font-weight:700;}
  .src{font-size:11px;color:var(--muted);font-style:italic;}
  .g2{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
  @media(max-width:560px){.g2{grid-template-columns:1fr;}}
  .mstrip{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px;}
  .mtile{flex:1 1 140px;background:var(--card);border:1px solid var(--border);border-radius:8px;padding:10px 14px;}
  .ticker{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:2px;}
  .mval{font-size:18px;font-weight:700;color:var(--white);}
  .mchg{font-size:12px;font-weight:600;}
  .up{color:var(--green);} .dn{color:var(--red);} .neu{color:var(--accent);}
  .orow{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--border);}
  .orow:last-child{border-bottom:none;}
  .opct{font-size:15px;font-weight:800;min-width:46px;text-align:right;}
  .obar{flex:1;background:#1a1d26;border-radius:4px;height:6px;}
  .obar div{height:6px;border-radius:4px;}
  .fc{background:var(--card);border:1px solid var(--border);border-radius:8px;padding:14px 16px;}
  .fc h4{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:var(--muted);margin-bottom:8px;}
  .fc p{font-size:14px;line-height:1.6;}
  .wbig{font-size:22px;font-weight:800;color:var(--accent);}
  .wph{font-size:12px;color:var(--muted);}
  .wpos{font-size:11px;color:var(--purple);text-transform:uppercase;letter-spacing:.8px;margin:4px 0 8px;}
  .refresh-bar{position:fixed;bottom:20px;right:20px;}
  .refresh-btn{background:var(--accent);color:#0d0f14;border:none;padding:10px 20px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;box-shadow:0 4px 20px rgba(232,197,102,.3);}
  .refresh-btn:hover{opacity:.85;}
  footer{text-align:center;font-size:11px;color:var(--muted);margin-top:36px;padding-top:16px;border-top:1px solid var(--border);}
`;

function buildHtml(dateStr, d) {
  const dirClass = (dir) => dir === "up" ? "up" : dir === "dn" ? "dn" : "neu";
  const dirArrow = (dir) => dir === "up" ? "▲" : dir === "dn" ? "▼" : "–";
  const barColor = (c) => c === "green" ? "var(--green)" : c === "red" ? "var(--red)" : "var(--accent)";
  const [jokeSetup, jokePunch] = (d.dadjoke || "Why don't scientists trust atoms?|Because they make up everything").split("|");
  const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZoneName: "short" });

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>Daily Brief — ${dateStr}</title>
<style>${CSS}</style>
</head>
<body>
<div class="container">

  <div class="masthead">
    <div class="masthead-top">
      <div class="logo">THE <span>DAILY BRIEF</span></div>
      <div class="dateline">${dateStr} · Non-Partisan Edition</div>
    </div>
    <div class="hbanner">
      <p>Top Story</p>
      <h2>${d.topStory || "No headline available"}</h2>
    </div>
  </div>

  <div class="section">
    <div class="sec-hdr"><span>🌍</span><span class="sec-title">World News</span><span class="badge br">Top Stories</span></div>
    <div class="card">
      <ul class="bl">${(d.world || []).map(b => `<li>${b}</li>`).join("")}</ul>
    </div>
  </div>

  <div class="section">
    <div class="sec-hdr"><span>🛡️</span><span class="sec-title">Defense & Military</span><span class="badge br">Updates</span></div>
    <div class="card">
      <ul class="bl">${(d.defense || []).map(b => `<li>${b}</li>`).join("")}</ul>
    </div>
  </div>

  <div class="section">
    <div class="sec-hdr"><span>📊</span><span class="sec-title">Markets</span><span class="badge by">Live Data</span></div>
    <div class="mstrip">
      ${[
        { label: "S&P 500", k: "sp500" },
        { label: "Nasdaq", k: "nasdaq" },
        { label: "Brent Crude", k: "oil" },
        { label: "Gold", k: "gold" },
      ].map(({ label, k }) => {
        const m = (d.markets || {})[k] || {};
        return `<div class="mtile"><div class="ticker">${label}</div><div class="mval">${m.val || "—"}</div><div class="mchg ${dirClass(m.dir)}">${dirArrow(m.dir)} ${m.chg || ""}</div></div>`;
      }).join("")}
    </div>
    <div class="card">
      <ul class="bl">${((d.markets || {}).bullets || []).map(b => `<li>${b}</li>`).join("")}</ul>
    </div>
  </div>

  <div class="section">
    <div class="sec-hdr"><span>🎰</span><span class="sec-title">Kalshi & Prediction Markets</span><span class="badge bp">Odds</span></div>
    <div class="card">
      <div class="clabel" style="color:var(--purple)">Notable Markets</div>
      ${(d.kalshi || []).map(k => `
        <div class="orow">
          <div style="flex:1;font-size:13px">${k.label}</div>
          <div class="opct" style="color:${barColor(k.color)}">${k.pct}%</div>
          <div class="obar"><div style="width:${k.pct}%;background:${barColor(k.color)}"></div></div>
        </div>`).join("")}
    </div>
  </div>

  <div class="section">
    <div class="sec-hdr"><span>💻</span><span class="sec-title">Tech</span><span class="badge bb">Updates</span></div>
    <div class="card">
      <ul class="bl">${(d.tech || []).map(b => `<li>${b}</li>`).join("")}</ul>
    </div>
  </div>

  <div class="section">
    <div class="sec-hdr"><span>🎉</span><span class="sec-title">Trivia · Dad Joke · Word of the Day</span><span class="badge bg2">Daily Extras</span></div>
    <div class="g2">
      <div class="fc"><h4>🧠 Trivia Fact</h4><p>${d.trivia || ""}</p></div>
      <div class="fc"><h4>😂 Dad Joke</h4><p>${jokeSetup}<br><br><strong>${jokePunch}</strong></p></div>
    </div>
    <div class="fc" style="margin-top:10px">
      <h4>📖 Word of the Day</h4>
      <div class="wbig">${(d.word || {}).word || ""}</div>
      <div class="wph">${(d.word || {}).phonetic || ""}</div>
      <div class="wpos">${(d.word || {}).pos || ""}</div>
      <p><strong>Definition:</strong> ${(d.word || {}).def || ""}</p>
      <p style="margin-top:8px;color:var(--muted);font-size:13px;"><em>"${(d.word || {}).example || ""}"</em></p>
    </div>
  </div>

  <div class="refresh-bar">
    <button class="refresh-btn" onclick="window.location.reload()">↻ Refresh Brief</button>
  </div>

  <footer>
    <p>THE DAILY BRIEF · ${dateStr}</p>
    <p style="margin-top:4px;">Generated by Claude AI + Live Web Search · Last generated: ${now}</p>
    <p style="margin-top:6px;">Non-partisan · Sources cited inline · Refreshes hourly</p>
  </footer>

</div>
</body>
</html>`;
}

function buildPrompt(dateStr) {
  return `Today is ${dateStr}. Search for current news on these topics (run 4 web searches):
1. Top world news today
2. US stock market oil gold prices today
3. US military defense news today
4. Apple tech news today

Then return ONLY a valid JSON object — no markdown, no fences, no explanation:

{
  "topStory": "one sentence headline of biggest story today",
  "world": ["bullet with source — Reuters", "bullet — CNN", "bullet — AP", "bullet — NPR", "bullet — BBC"],
  "defense": ["bullet — Source", "bullet — Source", "bullet — Source"],
  "markets": {
    "sp500": {"val": "5,123.45", "chg": "+0.4%", "dir": "up"},
    "nasdaq": {"val": "18,234.10", "chg": "-0.2%", "dir": "dn"},
    "oil": {"val": "$72.10", "chg": "+1.1%", "dir": "up"},
    "gold": {"val": "$2,910", "chg": "+0.3%", "dir": "up"},
    "bullets": ["market note — Source", "market note — Source", "market note — Source"]
  },
  "kalshi": [
    {"label": "Relevant prediction market question", "pct": 62, "color": "green"},
    {"label": "Another market question", "pct": 35, "color": "yellow"},
    {"label": "Another market question", "pct": 18, "color": "red"}
  ],
  "tech": ["Apple news — Source", "tech bullet — Source", "tech bullet — Source", "tech bullet — Source"],
  "trivia": "Interesting fact connected to today's news",
  "dadjoke": "Setup line here|Punchline here",
  "word": {"word": "Aplomb", "phonetic": "/əˈplɒm/", "pos": "Noun", "def": "Self-confidence in difficult situations", "example": "She handled the crisis with remarkable aplomb."}
}`;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
  res.setHeader("Content-Type", "text/html");

  try {
    const dateStr = new Date().toLocaleDateString("en-US", {
      weekday: "long", year: "numeric", month: "long", day: "numeric",
    });

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      messages: [{ role: "user", content: buildPrompt(dateStr) }],
    }, { headers: { "anthropic-beta": "web-search-2025-03-05" } });

    const text = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");

    // Extract JSON robustly
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");
    const data = JSON.parse(jsonMatch[0]);

    res.send(buildHtml(dateStr, data));
  } catch (err) {
    console.error("Brief error:", err);
    res.send(`<!DOCTYPE html><html><head><meta charset="UTF-8"/>
<style>body{background:#0d0f14;color:#d6dae8;font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;}
.box{background:#13161e;border:1px solid #1f2330;border-left:4px solid #e05c5c;border-radius:8px;padding:32px;max-width:480px;text-align:center;}
h2{color:#e05c5c;margin-bottom:12px;}p{color:#6b7280;font-size:14px;line-height:1.6;}
button{margin-top:20px;background:#e8c566;color:#0d0f14;border:none;padding:10px 24px;border-radius:8px;font-weight:700;cursor:pointer;}</style>
</head><body><div class="box"><h2>Brief Generation Failed</h2>
<p>The AI couldn't generate today's brief. Try refreshing — it usually works on the second attempt.</p>
<p style="margin-top:8px;font-size:12px;color:#3a3f55;">Error: ${err.message}</p>
<button onclick="window.location.reload()">↻ Try Again</button></div></body></html>`);
  }
}
