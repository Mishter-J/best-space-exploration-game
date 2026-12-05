import { WORLD, SITES, HAZARDS, routeCost } from "./star-map-data.js";
import { createShip, applyThrust, steerToward, driftShip, clampShipToMap } from "./ship-physics.js";
import { createDiscoveryLog, scanReport } from "./discovery-log.js";
import { drawSpace } from "./render-space.js";

const canvas = document.querySelector("#space-canvas");
const ctx = canvas.getContext("2d");
const log = createDiscoveryLog(document.querySelector("#discovery-log"));
const ui = {
  fuel: document.querySelector("#fuel-value"), hull: document.querySelector("#hull-value"),
  samples: document.querySelector("#sample-value"), time: document.querySelector("#time-value"),
  fuelMeter: document.querySelector("#fuel-meter"), hullMeter: document.querySelector("#hull-meter"),
  banner: document.querySelector("#banner"), advice: document.querySelector("#route-advice"), sites: document.querySelector("#site-list")
};

const state = {
  running: false, paused: false, over: false, timeLeft: WORLD.solSeconds,
  fuel: 100, hull: 100, samples: 0, ship: createShip(), waypoint: null,
  selectedSiteId: "verdant", scanPulse: 0, banner: "Choose a world. Every burn is a decision.",
  sites: SITES.map((site) => ({ ...site, done: false, revealed: !site.hidden })), hazards: HAZARDS
};
const keys = new Set();
let lastTime = performance.now();

function selectedSite() { return state.sites.find((site) => site.id === state.selectedSiteId); }
function nearestSite() {
  return state.sites.filter((site) => site.revealed).map((site) => ({ site, distance: Math.hypot(site.x - state.ship.x, site.y - state.ship.y) })).sort((a, b) => a.distance - b.distance)[0];
}

function renderSiteList() {
  ui.sites.innerHTML = state.sites.filter((site) => site.revealed).map((site) => {
    const cost = routeCost(state.ship, site);
    return `<button class="site-chip ${site.done ? "done" : ""}" data-site="${site.id}">${site.name}<small>${site.note} Route: ${cost.fuel} fuel, ${cost.time} sol.</small></button>`;
  }).join("");
  ui.sites.querySelectorAll("[data-site]").forEach((button) => button.addEventListener("click", () => setCourse(button.dataset.site)));
}

function setCourse(siteId) {
  const site = state.sites.find((item) => item.id === siteId);
  if (!site) return;
  state.selectedSiteId = site.id;
  state.waypoint = { x: site.x, y: site.y };
  const cost = routeCost(state.ship, site);
  state.banner = `Course laid for ${site.name}: about ${cost.fuel} fuel if you burn straight.`;
  ui.advice.textContent = `${site.name}: ${site.note} Straight burn costs about ${cost.fuel} fuel; drifting saves fuel but spends sol time.`;
  renderSiteList();
}

function startSurvey() {
  if (state.over) return;
  state.running = true;
  state.banner = "Survey launched. Click a planet or thrust with WASD.";
  setCourse("verdant");
  log.addDiscovery("Launch: the survey ship left Home Dock with 100 fuel and a bright sol clock.");
}

function scanPulse() {
  if (!state.running || state.over) return;
  state.scanPulse = 1;
  const veil = state.sites.find((site) => site.id === "veil");
  if (!veil.revealed && Math.hypot(veil.x - state.ship.x, veil.y - state.ship.y) < 330) {
    veil.revealed = true;
    log.addDiscovery("Discovery: Veil Comet appeared on the chart. A nearer sample now changes the route.");
    state.banner = "Scan found Veil Comet. The cheap route just changed.";
  } else {
    log.addDiscovery(scanReport(state.ship, state.sites, state.hazards));
    state.banner = "Scan pulse answered across the rim.";
  }
  renderSiteList();
}

function collectAtSite() {
  if (!state.running || state.over) return;
  const near = nearestSite();
  if (!near || near.distance > near.site.radius + 34) {
    state.banner = "Too far to land. Bring the ship beside a world, then collect.";
    return;
  }
  const site = near.site;
  if (site.id === "home") {
    if (state.samples >= WORLD.sampleGoal) endSurvey(true, "Home again: five samples sealed, the rim chart complete.");
    else state.banner = `Home Dock needs ${WORLD.sampleGoal - state.samples} more sample(s).`;
    return;
  }
  if (site.done) { state.banner = `${site.name} is already surveyed.`; return; }
  site.done = true;
  if (site.kind === "depot") {
    state.fuel = Math.min(100, state.fuel + site.fuel);
    log.addDiscovery(`Depot: Ember Belt raft added ${site.fuel} fuel. Far Lantern is reachable now.`);
    state.banner = "Refuelled. The far route is back on the table.";
  } else {
    state.samples += site.samples || 1;
    log.addDiscovery(`Discovery at ${site.name}: ${site.note} Samples now ${state.samples}/${WORLD.sampleGoal}.`);
    state.banner = site.id === "choir" ? "Choir Ruin sang a shortcut: scan range feels wider, choose boldly." : `${site.name} surveyed. Pick the next world before the clock thins.`;
  }
  renderSiteList();
}

function endSurvey(won, message) {
  state.over = true;
  state.running = false;
  state.banner = message;
  log.addDiscovery(won ? "Survey complete: the ship returned with a full sample case." : `Survey ended: ${message}`);
}

function burnFuel(amount) {
  state.fuel = Math.max(0, state.fuel - amount);
  if (state.fuel <= 0 && Math.hypot(state.ship.vx, state.ship.vy) < 4) endSurvey(false, "Fuel spent and the ship drifted still. The rim keeps its secrets.");
}

function updateShip(dt) {
  state.ship.thrusting = false;
  const boost = keys.has("shift");
  const manual = { x: (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0), y: (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0) };
  if (manual.x || manual.y) {
    const length = Math.hypot(manual.x, manual.y);
    applyThrust(state.ship, { x: manual.x / length, y: manual.y / length }, dt, boost);
    burnFuel(dt * (boost ? 7 : 3.4));
  } else if (state.waypoint && state.fuel > 0) {
    const distance = steerToward(state.ship, state.waypoint, dt, boost);
    burnFuel(dt * (boost ? 6.2 : 3));
    if (distance < 26) state.waypoint = null;
  }
  driftShip(state.ship, dt);
  clampShipToMap(state.ship, WORLD);
  for (const hazard of state.hazards) {
    if (Math.hypot(hazard.x - state.ship.x, hazard.y - state.ship.y) < hazard.radius) {
      state.hull = Math.max(0, state.hull - dt * 7);
      state.banner = `${hazard.name} is chewing the hull. Burn clear or drift around it.`;
      if (state.hull <= 0) endSurvey(false, "Hull breached in the shard drift.");
    }
  }
}

function updateHud() {
  ui.fuel.textContent = Math.ceil(state.fuel);
  ui.hull.textContent = Math.ceil(state.hull);
  ui.samples.textContent = `${state.samples} / ${WORLD.sampleGoal}`;
  ui.time.textContent = Math.ceil(state.timeLeft);
  ui.fuelMeter.style.width = `${state.fuel}%`;
  ui.hullMeter.style.width = `${state.hull}%`;
  ui.banner.textContent = state.banner;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (state.running && !state.paused && !state.over) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) endSurvey(false, "The sol clock ran out before the ship came home.");
    updateShip(dt);
  }
  state.scanPulse = Math.max(0, state.scanPulse - dt * 0.9);
  drawSpace(ctx, state);
  updateHud();
  requestAnimationFrame(frame);
}

canvas.addEventListener("click", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * WORLD.width / rect.width;
  const y = (event.clientY - rect.top) * WORLD.height / rect.height;
  const site = state.sites.filter((item) => item.revealed).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (site && Math.hypot(site.x - x, site.y - y) < 90) setCourse(site.id);
  else { state.waypoint = { x, y }; state.banner = "Waypoint set in open space. Drift is free; burning is faster."; }
});
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  keys.add(key);
  if (key === " ") { event.preventDefault(); scanPulse(); }
  if (key === "e") collectAtSite();
  if (key === "p") state.paused = !state.paused;
});
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
document.querySelector("#start-button").addEventListener("click", startSurvey);
document.querySelector("#scan-button").addEventListener("click", scanPulse);
document.querySelector("#collect-button").addEventListener("click", collectAtSite);
renderSiteList();
updateHud();
requestAnimationFrame(frame);
