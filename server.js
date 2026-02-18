import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 8080;

const OPENAI_API_ENDPOINT = "https://openai-api-proxy-746164391621.us-west1.run.app";
const STUDENT_ID = "s1322222"; 

async function callLLM(messages) {
  const r = await fetch(OPENAI_API_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${STUDENT_ID}`
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages
    })
  });

  const data = await r.json();
  if (!r.ok) {
    throw new Error(data.error?.message || JSON.stringify(data));
  }
  return data.choices?.[0]?.message?.content || "";
}

app.post("/api/chat", async (req, res) => {
  try {
    const { name, tone, length, text } = req.body;
    const sys = `あなたは親切なAIです。名前:${name||"ゲスト"}, 口調:${tone}, 長さ:${length}で返信して。`;
    const reply = await callLLM([{ role: "system", content: sys }, { role: "user", content: text }]);
    res.json({ reply });
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.post("/api/fortune", async (req, res) => {
  try {
    const name = req.body.name || "あなた";
    const reply = await callLLM([
      { role: "system", content: "あなたは明るい占い師です。" },
      { role: "user", content: `${name}さんの今日の運勢を占って。` }
    ]);
    res.json({ reply });
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.post("/api/location", async (req, res) => {
  try {
    const { lat, lon } = req.body;
    const reply = await callLLM([
      { role: "system", content: "あなたは地域ガイドです。" },
      { role: "user", content: `緯度${lat}, 経度${lon}付近の面白い場所を教えて。` }
    ]);
    res.json({ reply });
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));