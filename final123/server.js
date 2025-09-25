
import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const SCRIPTS_PATH = path.join(__dirname, "scripts.json");
const ANALYTICS_PATH = path.join(__dirname, "analytics.json");
const SETTINGS_PATH = path.join(__dirname, "settings.json");

function readJson(p){ return JSON.parse(fs.readFileSync(p,"utf8")); }
function writeJson(p,obj){ fs.writeFileSync(p, JSON.stringify(obj, null, 2)); }

let scripts = readJson(SCRIPTS_PATH);
let analytics = readJson(ANALYTICS_PATH);
let settings = readJson(SETTINGS_PATH);

fs.watchFile(SCRIPTS_PATH, ()=>{ try{ scripts = readJson(SCRIPTS_PATH); console.log("🔄 scripts reloaded"); }catch(e){console.error(e);} });
fs.watchFile(ANALYTICS_PATH, ()=>{ try{ analytics = readJson(ANALYTICS_PATH); console.log("🔄 analytics reloaded"); }catch(e){console.error(e);} });
fs.watchFile(SETTINGS_PATH, ()=>{ try{ settings = readJson(SETTINGS_PATH); console.log("🔄 settings reloaded"); }catch(e){console.error(e);} });

function saveScript(trigger, reply){
  scripts[trigger] = reply;
  writeJson(SCRIPTS_PATH, scripts);
  if(!analytics[trigger]) analytics[trigger]=0;
  writeJson(ANALYTICS_PATH, analytics);
}

function incAnalytics(trigger){
  analytics[trigger] = (analytics[trigger] || 0) + 1;
  writeJson(ANALYTICS_PATH, analytics);
}

function findScript(message){
  const m = message.toLowerCase();
  for(const key of Object.keys(scripts)){
    const pattern = new RegExp("\\b"+key.replace(/[.*+?^${}()|[\\]\\\\]/g,"\\$&")+"\\b","i");
    if(pattern.test(m)) return {key, reply: scripts[key]};
  }
  return null;
}

const FALLBACKS = [
  "🥵 Let’s keep this going inside my page — more where that came from.",
  "😏 You’ll get more if you join me inside 😘",
  "🔥 Trust me, it’s way hotter inside my page.",
  "😉 Come see me on my OF — I’m waiting.",
  "😘 Your loss if you don’t join — but I’ll be here."
];

app.post("/api/chat", async (req,res)=>{
  const userMessage = (req.body.message||"").trim();
  if(!userMessage) return res.json({reply:"Say something 😉"});

  // check saved scripts
  const found = findScript(userMessage);
  if(found){
    incAnalytics(found.key);
    return res.json({reply: found.reply, source:"script"});
  }

  // call Gemini
  if(!GEMINI_API_KEY){
    const pick = FALLBACKS[Math.floor(Math.random()*FALLBACKS.length)];
    return res.json({reply: pick, source:"fallback"});
  }

  const prompt = `You are Daniel, an OnlyFans model chatting on Grindr. Keep replies short, direct, playful, and do NOT arrange meetups. User: "${userMessage}"`;

  try{
    const resp = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key="+GEMINI_API_KEY, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body: JSON.stringify({
        contents:[{role:"user", parts:[{text:prompt}]}],
        generationConfig:{temperature:0.8, topP:0.95, topK:40, maxOutputTokens:180}
      })
    });

    if(!resp.ok){
      const txt = await resp.text();
      console.error("Gemini error:", txt);
      const pick = FALLBACKS[Math.floor(Math.random()*FALLBACKS.length)];
      return res.json({reply: "⚠️ Gemini error: "+txt+" — "+pick, source:"fallback"});
    }

    const data = await resp.json();
    const geminiText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if(!geminiText){
      const pick = FALLBACKS[Math.floor(Math.random()*FALLBACKS.length)];
      return res.json({reply: pick, source:"fallback"});
    }

    // optionally save based on teaching mode
    const tx = userMessage.toLowerCase();
    if(settings.teachingMode){
      saveScript(tx, geminiText);
    }
    incAnalytics(tx);
    return res.json({reply: geminiText, source:"gemini"});
  }catch(err){
    console.error("Server->Gemini error:", err);
    const pick = FALLBACKS[Math.floor(Math.random()*FALLBACKS.length)];
    return res.json({reply: "⚠️ Error connecting to Gemini — "+pick, source:"fallback"});
  }
});

// Admin API
app.get("/api/admin/data", (req,res)=>{
  res.json({scripts, analytics, settings});
});
app.post("/api/admin/saveScript", (req,res)=>{
  const {key, reply} = req.body;
  if(!key || !reply) return res.status(400).json({error:"key & reply required"});
  saveScript(key, reply);
  res.json({ok:true});
});
app.post("/api/admin/deleteScript", (req,res)=>{
  const {key} = req.body;
  if(!key) return res.status(400).json({error:"key required"});
  delete scripts[key];
  writeJson(SCRIPTS_PATH, scripts);
  delete analytics[key];
  writeJson(ANALYTICS_PATH, analytics);
  res.json({ok:true});
});
app.post("/api/admin/settings", (req,res)=>{
  const s = req.body;
  settings = {...settings, ...s};
  writeJson(SETTINGS_PATH, settings);
  res.json({ok:true, settings});
});

// serve admin UI
app.get("/admin", (req,res)=>{
  res.sendFile(path.join(__dirname, "public", "admin", "index.html"));
});

// serve index by default
app.get("*", (req,res)=>{
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, ()=>console.log("🚀 Server listening on http://localhost:"+PORT));
