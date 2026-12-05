export const WORLD = { width: 960, height: 600, sampleGoal: 5, solSeconds: 180 };

export const SITES = [
  { id: "home", name: "Home Dock", kind: "dock", x: 118, y: 492, radius: 24, color: "#ffd166", note: "Return here with five samples." },
  { id: "verdant", name: "Verdant Reach", kind: "sample", x: 248, y: 356, radius: 34, color: "#57cc99", samples: 1, note: "Moss seas under a green dawn." },
  { id: "ember", name: "Ember Belt Depot", kind: "depot", x: 430, y: 438, radius: 27, color: "#ff9f6e", fuel: 38, note: "A refuel raft among warm stones." },
  { id: "glass", name: "Glass Ocean", kind: "sample", x: 522, y: 250, radius: 38, color: "#6ecbff", samples: 1, note: "Clear water rings a bright shore." },
  { id: "choir", name: "Choir Ruin", kind: "ruin", x: 688, y: 382, radius: 30, color: "#c4a7ff", samples: 1, note: "Stone bells hum when scanned." },
  { id: "lantern", name: "Far Lantern", kind: "sample", x: 824, y: 142, radius: 42, color: "#ffe29a", samples: 2, note: "Far, rich, and worth the burn." },
  { id: "veil", name: "Veil Comet", kind: "hidden", x: 356, y: 128, radius: 22, color: "#9ff5e4", samples: 1, hidden: true, note: "Only a scan pulse finds its tail." }
];

export const HAZARDS = [
  { id: "shard-a", name: "Shard Drift", x: 612, y: 300, radius: 46 },
  { id: "shard-b", name: "Cold Shard Field", x: 286, y: 214, radius: 38 }
];

export function siteById(id) {
  return SITES.find((site) => site.id === id);
}

export function routeCost(from, site) {
  const distance = Math.hypot(site.x - from.x, site.y - from.y);
  return { distance: Math.round(distance), fuel: Math.max(4, Math.round(distance / 18)), time: Math.max(5, Math.round(distance / 22)) };
}
