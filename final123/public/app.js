
const chat = document.getElementById("chat");
const input = document.getElementById("input");
const sendBtn = document.getElementById("send");
const typing = document.getElementById("typing");
const resetBtn = document.getElementById("resetBtn");
const STORAGE_KEY = "daniel_chat_history_final";

function formatTime(d=new Date()){return d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});}
function escapeHtml(s){return s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");}

function addMessage(text, who="bot", save=true, meta=null){
  const el = document.createElement("div");
  el.className = "bubble " + (who==="user" ? "user" : "bot");
  el.innerHTML = `<div>${escapeHtml(text)}</div><div class="time">${formatTime()}</div>`;
  chat.appendChild(el);
  chat.scrollTo({top: chat.scrollHeight, behavior:"smooth"});
  if(save) saveHistory({who,text,time:Date.now(),meta});
}

function saveHistory(entry){
  const cur = JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");
  cur.push(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cur));
}

function loadHistory(){
  const cur = JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");
  for(const e of cur) addMessage(e.text, e.who, false);
}

async function sendMessage(){
  const msg = input.value.trim();
  if(!msg) return;
  addMessage(msg, "user");
  input.value = "";
  typing.style.display = "flex";
  try{
    const res = await fetch("/api/chat", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({message: msg})});
    const data = await res.json();
    await new Promise(r=>setTimeout(r, 400 + Math.random()*600));
    typing.style.display = "none";
    addMessage(data.reply || "Hmm...", "bot", true, {source: data.source});
  }catch(e){
    typing.style.display = "none";
    addMessage("⚠️ Network error. Try again.", "bot", true, {error: true});
  }
}

function resetChat(){
  localStorage.removeItem(STORAGE_KEY);
  chat.innerHTML = "";
  // No auto-greeting; waits for user to message first
}

sendBtn.onclick = sendMessage;
input.addEventListener("keydown", e=>{ if(e.key==="Enter") sendMessage(); });
resetBtn.onclick = resetChat;

// load history on start
loadHistory();
