const STORAGE_KEY = "portfleet-data-v1";

const seedVehicles = [
  {
    id: "TRK-017",
    type: "Camion",
    zone: "Terminal conteneurs",
    status: "Disponible",
    maintenance: "2026-07-14",
  },
  {
    id: "FLT-009",
    type: "Chariot élévateur",
    zone: "Quai Nord",
    status: "En mission",
    maintenance: "2026-06-20",
  },
];

const tableBody = document.querySelector("#vehicle-table");
const rowTemplate = document.querySelector("#row-template");
const form = document.querySelector("#vehicle-form");

let fleet = loadFleet();
render();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const newVehicle = {
    id: String(data.get("id")).trim().toUpperCase(),
    type: String(data.get("type")),
    zone: String(data.get("zone")),
    status: "Disponible",
    maintenance: String(data.get("maintenance")),
  };

  const duplicate = fleet.some((vehicle) => vehicle.id === newVehicle.id);
  if (duplicate) {
    window.alert("Cet identifiant existe déjà.");
    return;
  }

  fleet.push(newVehicle);
  persist();
  render();
  form.reset();
});

function loadFleet() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [...seedVehicles];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...seedVehicles];
  } catch {
    return [...seedVehicles];
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fleet));
}

function render() {
  tableBody.innerHTML = "";

  for (const vehicle of fleet) {
    const row = rowTemplate.content.cloneNode(true);
    row.querySelector(".cell-id").textContent = vehicle.id;
    row.querySelector(".cell-type").textContent = vehicle.type;
    row.querySelector(".cell-zone").textContent = vehicle.zone;

    const statusCell = row.querySelector(".cell-status");
    statusCell.textContent = vehicle.status;
    statusCell.className =
      vehicle.status === "En mission" ? "cell-status status-mission" : "cell-status status-disponible";

    row.querySelector(".cell-maintenance").textContent = formatDate(vehicle.maintenance);

    const button = row.querySelector(".mission-btn");
    button.textContent = vehicle.status === "En mission" ? "Clôturer mission" : "Affecter mission";
    button.addEventListener("click", () => {
      vehicle.status = vehicle.status === "En mission" ? "Disponible" : "En mission";
      persist();
      render();
    });

    tableBody.appendChild(row);
  }

  document.querySelector("#kpi-active").textContent = String(fleet.length);
  document.querySelector("#kpi-missions").textContent = String(
    fleet.filter((vehicle) => vehicle.status === "En mission").length,
  );

  const today = new Date();
  const alerts = fleet.filter((vehicle) => {
    const maintenanceDate = new Date(vehicle.maintenance);
    const diffDays = (maintenanceDate - today) / (1000 * 60 * 60 * 24);
    return diffDays <= 30;
  });

  document.querySelector("#kpi-alerts").textContent = String(alerts.length);
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("fr-FR").format(date);
}
