export function createShip() {
  return { x: 118, y: 492, vx: 0, vy: 0, angle: -0.7, thrusting: false, boost: false, trail: [] };
}

export function applyThrust(ship, direction, dt, boost) {
  const power = boost ? 118 : 72;
  ship.vx += direction.x * power * dt;
  ship.vy += direction.y * power * dt;
  ship.angle = Math.atan2(direction.y, direction.x);
  ship.thrusting = true;
  ship.boost = boost;
}

export function steerToward(ship, target, dt, boost) {
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const distance = Math.hypot(dx, dy) || 1;
  const desired = { x: dx / distance, y: dy / distance };
  const approachSpeed = Math.min(120, Math.max(18, distance * 0.9));
  const wantedVx = desired.x * approachSpeed;
  const wantedVy = desired.y * approachSpeed;
  ship.vx += (wantedVx - ship.vx) * Math.min(1, dt * 2.4);
  ship.vy += (wantedVy - ship.vy) * Math.min(1, dt * 2.4);
  ship.angle = Math.atan2(desired.y, desired.x);
  ship.thrusting = distance > 30;
  ship.boost = boost && distance > 150;
  return distance;
}

export function driftShip(ship, dt) {
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.vx *= 0.999;
  ship.vy *= 0.999;
  ship.trail.push({ x: ship.x, y: ship.y, life: 1 });
  ship.trail = ship.trail.filter((point) => (point.life -= dt * 0.55) > 0).slice(-42);
}

export function clampShipToMap(ship, world) {
  ship.x = Math.max(18, Math.min(world.width - 18, ship.x));
  ship.y = Math.max(18, Math.min(world.height - 18, ship.y));
}
