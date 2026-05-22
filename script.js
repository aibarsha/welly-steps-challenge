const ADMIN_PIN = "1973";

const initialParticipants = [
  { name: "Golf", role: "Junior School / Thai Teacher", week1: 107402, week2: 124404, week3: "" },
  { name: "White", role: "Senior School / Library ALT", week1: 60212, week2: 50571, week3: "" },
  { name: "Gianni", role: "Junior School / Music Teacher", week1: 136579, week2: 136073, week3: "" },
  { name: "Gemma", role: "Junior School / EAL Teacher", week1: 70252, week2: 68885, week3: "" },
  { name: "Alec", role: "Junior School / Floating ALT", week1: 122826, week2: 117094, week3: "" },
  { name: "Stewart", role: "Senior School / SLT", week1: 81611, week2: 106104, week3: "" },
  { name: "Colum", role: "Junior School / Cover Teacher", week1: 86609, week2: 0, week3: "" },
  { name: "Marcin", role: "Senior School / Maths Teacher", week1: 64306, week2: 71266, week3: "" },
  { name: "Aiba", role: "Senior School / Maths Teacher", week1: 44495, week2: 35307, week3: "" },
  { name: "Paul", role: "Senior School / SLT", week1: 85019, week2: 90253, week3: "" },
  { name: "Marjorie", role: "Junior School / Year 2 ALT", week1: 115239, week2: 118374, week3: "" },
  { name: "Molly", role: "Senior School / Mandarin HOD", week1: 43786, week2: 0, week3: "" },
  { name: "Jayne", role: "Junior School / Reception Teacher", week1: 77638, week2: 87378, week3: "" },
  { name: "Shannon", role: "Junior School / Pre-Nursery Teacher", week1: 77203, week2: 124330, week3: "" },
  { name: "Nathalie", role: "Senior School / French Teacher", week1: 40911, week2: 45389, week3: "" },
  { name: "Jenks", role: "Junior School / Year 1 Teacher", week1: 56671, week2: 43084, week3: "" },
  { name: "Darwin", role: "Junior School / Year 5 ALT", week1: 76221, week2: 0, week3: "" },
  { name: "Audria", role: "Junior School / Year 1 ALT", week1: 69611, week2: 84152, week3: "" },
  { name: "Paul", role: "Senior School / Learning Support", week1: 72331, week2: 86429, week3: "" },
  { name: "Hameedah", role: "Junior School / Year 3 ALT", week1: 76781, week2: 94800, week3: "" },
  { name: "Jen", role: "Junior School / Year 1 ALT", week1: 64735, week2: 138236, week3: "" }
];

let participants = loadParticipants();
let activeBoard = "overall";
let isAdmin = false;
let searchTerm = "";

const boardLabels = {
  overall: "Overall Top 10",
  week1: "Week 1 Top 10",
  week2: "Week 2 Top 10",
  week3: "Week 3 Top 10"
};

function cloneData(data) {
  return JSON.parse(JSON.stringify(data));
}

function loadParticipants() {
  try {
    const saved = localStorage.getItem("wellyStepsParticipantsFiveColours");
    return saved ? JSON.parse(saved) : cloneData(initialParticipants);
  } catch {
    return cloneData(initialParticipants);
  }
}

function saveParticipants() {
  localStorage.setItem("wellyStepsParticipantsFiveColours", JSON.stringify(participants));
}

function parseSteps(value) {
  if (value === "" || value === null || value === undefined) return 0;
  return Number(String(value).replace(/,/g, "")) || 0;
}

function formatNumber(value) {
  return parseSteps(value).toLocaleString("en-GB");
}

function getDataWithTotals() {
  return participants.map((person) => {
    const total =
      parseSteps(person.week1) +
      parseSteps(person.week2) +
      parseSteps(person.week3);

    return { ...person, total };
  });
}

function renderStats() {
  const data = getDataWithTotals();
  const total = data.reduce((sum, person) => sum + person.total, 0);
  const junior = data
    .filter((person) => person.role.toLowerCase().includes("junior"))
    .reduce((sum, person) => sum + person.total, 0);
  const senior = data
    .filter((person) => person.role.toLowerCase().includes("senior"))
    .reduce((sum, person) => sum + person.total, 0);

  document.getElementById("totalSteps").textContent = formatNumber(total);
  document.getElementById("participantCount").textContent = data.length;
  document.getElementById("juniorSteps").textContent = formatNumber(junior);
  document.getElementById("seniorSteps").textContent = formatNumber(senior);
}

function renderLeaderboard() {
  const data = getDataWithTotals();

  const ranked = data
    .map((person) => {
      const score = activeBoard === "overall" ? person.total : parseSteps(person[activeBoard]);
      return { ...person, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  document.getElementById("leaderboardTitle").textContent = boardLabels[activeBoard];

  const leaderboard = document.getElementById("leaderboard");
  leaderboard.innerHTML = "";

  ranked.forEach((person, index) => {
    const row = document.createElement("div");
    row.className = "leaderboardRow";

    row.innerHTML = `
      <div class="rank">${index + 1}</div>
      <div class="person">
        <strong>${escapeHtml(person.name)}</strong>
        <span>${escapeHtml(person.role)}</span>
      </div>
      <div class="score">
        <strong>${formatNumber(person.score)}</strong>
        <span>steps</span>
      </div>
    `;

    leaderboard.appendChild(row);
  });
}

function renderSpreadsheet() {
  if (!isAdmin) return;

  const data = getDataWithTotals();
  const filtered = data.filter((person) => {
    const term = searchTerm.toLowerCase();
    return person.name.toLowerCase().includes(term) || person.role.toLowerCase().includes(term);
  });

  const body = document.getElementById("spreadsheetBody");
  body.innerHTML = "";

  filtered.forEach((person) => {
    const originalIndex = participants.findIndex(
      (p) => p.name === person.name && p.role === person.role
    );

    const row = document.createElement("tr");

    row.innerHTML = `
      <td><input value="${escapeAttribute(person.name)}" data-index="${originalIndex}" data-field="name"></td>
      <td><input value="${escapeAttribute(person.role)}" data-index="${originalIndex}" data-field="role"></td>
      <td><input inputmode="numeric" value="${escapeAttribute(person.week1)}" data-index="${originalIndex}" data-field="week1"></td>
      <td><input inputmode="numeric" value="${escapeAttribute(person.week2)}" data-index="${originalIndex}" data-field="week2"></td>
      <td><input inputmode="numeric" value="${escapeAttribute(person.week3)}" data-index="${originalIndex}" data-field="week3"></td>
      <td class="totalCell">${formatNumber(person.total)}</td>
    `;

    body.appendChild(row);
  });

  body.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", (event) => {
      const index = Number(event.target.dataset.index);
      const field = event.target.dataset.field;
      let value = event.target.value;

      if (field.startsWith("week")) {
        value = value.replace(/[^0-9]/g, "");
        event.target.value = value;
      }

      participants[index][field] = value;
      saveParticipants();
      renderAll();
    });
  });
}

function renderAdminState() {
  const spreadsheet = document.getElementById("spreadsheetSection");
  const pinForm = document.getElementById("pinForm");
  const lockButton = document.getElementById("lockButton");
  const status = document.getElementById("adminStatus");

  if (isAdmin) {
    spreadsheet.classList.remove("hidden");
    pinForm.classList.add("hidden");
    lockButton.classList.remove("hidden");
    status.textContent = "Admin mode is on. You can edit the private spreadsheet.";
  } else {
    spreadsheet.classList.add("hidden");
    pinForm.classList.remove("hidden");
    lockButton.classList.add("hidden");
    status.textContent = "Public view only shows the leaderboards. The private spreadsheet is hidden.";
  }
}

function renderAll() {
  renderStats();
  renderLeaderboard();
  renderAdminState();
  renderSpreadsheet();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

document.querySelectorAll(".tabButton").forEach((button) => {
  button.addEventListener("click", () => {
    activeBoard = button.dataset.board;

    document.querySelectorAll(".tabButton").forEach((b) => b.classList.remove("active"));
    button.classList.add("active");

    renderLeaderboard();
  });
});

document.getElementById("pinForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const pin = document.getElementById("pinInput").value;

  if (pin === ADMIN_PIN) {
    isAdmin = true;
    document.getElementById("pinInput").value = "";
    renderAll();
  } else {
    alert("Incorrect PIN.");
  }
});

document.getElementById("lockButton").addEventListener("click", () => {
  isAdmin = false;
  renderAll();
});

document.getElementById("searchInput").addEventListener("input", (event) => {
  searchTerm = event.target.value;
  renderSpreadsheet();
});

document.getElementById("addParticipantButton").addEventListener("click", () => {
  participants.push({
    name: "New participant",
    role: "School / Role",
    week1: "",
    week2: "",
    week3: ""
  });

  saveParticipants();
  renderAll();
});

document.getElementById("resetButton").addEventListener("click", () => {
  const confirmed = confirm("Reset all data back to the original Week 1 and Week 2 data?");
  if (!confirmed) return;

  participants = cloneData(initialParticipants);
  saveParticipants();
  renderAll();
});

renderAll();
