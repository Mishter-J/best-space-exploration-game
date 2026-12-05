const STARS = Array.from({ length: 170 }, (_, i) => ({ x: (i * 173) % 960, y: (i * 97) % 600, r: (i % 3) * 0.55 + 0.7, a: 0.35 + (i % 7) / 12 }));

export function drawSpace(ctx, state) {
  drawBackdrop(ctx, state);
  drawRoute(ctx, state);
  drawHazards(ctx, state);
  drawSites(ctx, state);
  drawScanPulse(ctx, state);
  drawShip(ctx, state.ship);
}

function drawBackdrop(ctx, state) {
  const gradient = ctx.createRadialGradient(260, 120, 40, 480, 300, 760);
  gradient.addColorStop(0, "#17365f");
  gradient.addColorStop(0.45, "#081426");
  gradient.addColorStop(1, "#02040a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 960, 600);
  ctx.fillStyle = "#ffffff";
  for (const star of STARS) {
    ctx.globalAlpha = star.a;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = "#5eead4";
  ctx.beginPath(); ctx.ellipse(690, 150, 210, 58, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#dceaff";
  ctx.font = "700 22px Georgia";
  ctx.fillText("RIM SURVEY CHART", 24, 34);
  ctx.font = "16px Georgia";
  ctx.fillStyle = "#a9bdd6";
  ctx.fillText(state.banner, 24, 58);
}

function drawRoute(ctx, state) {
  if (!state.waypoint) return;
  ctx.save();
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(state.ship.x, state.ship.y);
  ctx.lineTo(state.waypoint.x, state.waypoint.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(state.waypoint.x, state.waypoint.y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawHazards(ctx, state) {
  for (const hazard of state.hazards) {
    ctx.save();
    ctx.strokeStyle = "#ff8fa3aa";
    ctx.fillStyle = "#ff8fa322";
    ctx.beginPath(); ctx.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffd6dd";
    ctx.font = "13px Georgia";
    ctx.fillText(hazard.name, hazard.x - 42, hazard.y - hazard.radius - 8);
    ctx.restore();
  }
}

function drawSites(ctx, state) {
  for (const site of state.sites) {
    if (site.hidden && !site.revealed) continue;
    const glow = ctx.createRadialGradient(site.x - 10, site.y - 12, 4, site.x, site.y, site.radius + 18);
    glow.addColorStop(0, "#ffffff");
    glow.addColorStop(0.35, site.color);
    glow.addColorStop(1, "#00000000");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(site.x, site.y, site.radius + 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = site.color;
    ctx.beginPath(); ctx.arc(site.x, site.y, site.radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffffcc";
    ctx.lineWidth = site.id === state.selectedSiteId ? 4 : 1.5;
    ctx.stroke();
    if (site.kind === "sample" || site.kind === "hidden") {
      ctx.strokeStyle = "#ffffff88";
      ctx.beginPath(); ctx.ellipse(site.x, site.y + 4, site.radius + 18, site.radius * 0.34, -0.25, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 15px Georgia";
    ctx.fillText(site.name, site.x - site.radius, site.y + site.radius + 22);
    ctx.font = "12px Georgia";
    ctx.fillStyle = "#dceaff";
    ctx.fillText(site.done ? "surveyed" : site.kind, site.x - site.radius, site.y + site.radius + 39);
  }
}

function drawScanPulse(ctx, state) {
  if (state.scanPulse <= 0) return;
  const radius = (1 - state.scanPulse) * 260 + 30;
  ctx.save();
  ctx.globalAlpha = state.scanPulse;
  ctx.strokeStyle = "#5eead4";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(state.ship.x, state.ship.y, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawShip(ctx, ship) {
  ctx.save();
  ctx.strokeStyle = "#5eead488";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ship.trail.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
  ctx.stroke();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    ctx.fillStyle = ship.boost ? "#fff3b0" : "#ffb703";
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-34 - Math.random() * 8, -7); ctx.lineTo(-30, 7); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-14, -11); ctx.lineTo(-8, 0); ctx.lineTo(-14, 11); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(5, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
