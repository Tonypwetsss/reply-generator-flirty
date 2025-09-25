
async function fetchData(){
  const res = await fetch("/api/admin/data");
  return await res.json();
}

function renderScripts(scripts){
  const tbody = document.querySelector("#scriptsTable tbody");
  tbody.innerHTML = "";
  for(const k of Object.keys(scripts)){
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${k}</td><td>${scripts[k]}</td><td><button data-k="${k}" class="del">Delete</button><button data-k="${k}" class="edit">Edit</button></td>`;
    tbody.appendChild(tr);
  }
  tbody.querySelectorAll(".del").forEach(b=>b.onclick=async e=>{ const k=e.target.dataset.k; await fetch("/api/admin/deleteScript",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({key:k})}); load(); });
  tbody.querySelectorAll(".edit").forEach(b=>b.onclick=e=>{ const k=e.target.dataset.k; document.getElementById("k").value=k; document.getElementById("v").value=scripts[k]; });
}

async function load(){
  const data = await fetchData();
  renderScripts(data.scripts);
  document.getElementById("teaching").checked = data.settings.teachingMode;
  renderChart(data.analytics);
}

document.getElementById("saveScript").onclick = async ()=>{
  const k = document.getElementById("k").value.trim();
  const v = document.getElementById("v").value.trim();
  if(!k||!v) return alert("key & reply required");
  await fetch("/api/admin/saveScript",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({key:k,reply:v})});
  document.getElementById("k").value=""; document.getElementById("v").value="";
  load();
};

document.getElementById("refresh").onclick = load;
document.getElementById("teaching").onchange = async (e)=>{
  await fetch("/api/admin/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({teachingMode: e.target.checked})});
  load();
};

let chart;
function renderChart(analytics){
  const labels = Object.keys(analytics);
  const data = Object.values(analytics);
  const ctx = document.getElementById("chart").getContext("2d");
  if(chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "bar",
    data: { labels, datasets: [{ label: "Uses", data, backgroundColor: "rgba(54,162,235,0.6)" }] },
    options: { responsive:true, maintainAspectRatio:false }
  });
}

load();