// Paste your Project URL and publishable (anon) key here
const SUPABASE_URL = "https://hojnhqirzskndkxoctlq.supabase.co";
const SUPABASE_KEY = "sb_publishable_Pvh_jVFHw_9ZK3ZdEUe53w_kwY-Lnc3";

const DISTRICTS = [
  "Karakol: Center", "Karakol: Voskhod", "Karakol: Pristan",
  "Cholpon-Ata: Center", "Cholpon-Ata: Lakeside"
];
const el = (id) => document.getElementById(id);
let db;

for (const name of DISTRICTS) el("district").add(new Option(name, name));

function showMessage(text, type) {
  el("message").textContent = text;
  el("message").className = type;
}

// textContent keeps user comments from running as HTML
function addItem(list, color, title, details) {
  const li = document.createElement("li");
  li.className = color;
  li.textContent = title;
  const small = document.createElement("small");
  small.textContent = details;
  li.append(small);
  list.append(li);
}

async function loadReports() {
  el("state").className = "";
  el("state").textContent = "Loading reports…";
  try {
    const { data, error } = await db.from("reports").select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;

    el("state").textContent = data.length ? "" : "No reports yet. Add the first one.";
    el("reports").replaceChildren();
    el("districts").replaceChildren();

    for (const r of data) {
      const level = getLevel(r.aqi);
      addItem(el("reports"), level.color, `${r.district}: AQI ${r.aqi}, ${level.name}`,
        `${r.comment || "No comment"} (${new Date(r.created_at).toLocaleString()})`);
    }

    const averages = districtAverages(data);
    averages.forEach(function (d, i) {
      const level = getLevel(d.average);
      const worst = i === averages.length - 1 && averages.length > 1;
      addItem(el("districts"), level.color, `${d.district}: ${d.average}`,
        level.name + (worst ? ". Worst district" : ""));
    });
  } catch (e) {
    el("state").className = "error";
    el("state").textContent = "Could not load reports. Check the connection and reload.";
    console.error(e);
  }
}

el("form").addEventListener("submit", async function (event) {
  event.preventDefault();
  const text = el("aqi").value.trim();
  const aqi = Number(text);
  if (text === "" || !isValidAqi(aqi)) {
    showMessage("AQI must be a whole number from 0 to 500. Not saved.", "error");
    return;
  }
  el("save").disabled = true;
  showMessage("Saving…", "");
  try {
    const { error } = await db.from("reports").insert({
      district: el("district").value, aqi: aqi, comment: el("comment").value.trim()
    });
    if (error) throw error;
    showMessage("Report saved.", "success");
    el("aqi").value = "";
    el("comment").value = "";
    await loadReports();
  } catch (e) {
    showMessage("Could not save. Try again.", "error");
    console.error(e);
  }
  el("save").disabled = false;
});

try {
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  loadReports();
} catch (e) {
  el("state").className = "error";
  el("state").textContent = "Database is not connected. Check the URL and key in app.js.";
  el("save").disabled = true;
}
