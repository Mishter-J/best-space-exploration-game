export function createDiscoveryLog(element) {
  const entries = [];
  function addDiscovery(text) {
    entries.unshift(text);
    element.innerHTML = entries.slice(0, 7).map((entry) => `<li>${entry}</li>`).join("");
  }
  addDiscovery("Survey opened: Home Dock marked the rim worlds worth reaching.");
  addDiscovery("Route note: drifting saves fuel, but the sol clock never waits.");
  return { addDiscovery, entries };
}

export function scanReport(ship, sites, hazards) {
  const near = sites
    .filter((site) => !site.hidden || site.revealed)
    .map((site) => ({ site, distance: Math.round(Math.hypot(site.x - ship.x, site.y - ship.y)) }))
    .sort((a, b) => a.distance - b.distance)[0];
  const hazard = hazards.map((item) => ({ item, distance: Math.round(Math.hypot(item.x - ship.x, item.y - ship.y)) })).sort((a, b) => a.distance - b.distance)[0];
  return `Scan answered: ${near.site.name} is ${near.distance} marks away; ${hazard.item.name} glints ${hazard.distance} marks off.`;
}
