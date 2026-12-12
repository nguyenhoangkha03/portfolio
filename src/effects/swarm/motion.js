const fract = (n) => n - Math.floor(n);
export const noise = (seed) => fract(Math.sin(seed * 91.721 + 19.345) * 48281.712);
export const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(n, max));
export const smooth = (v) => v * v * (3 - 2 * v);
const mix = (a, b, t) => a + (b - a) * t;

export function agentsFor(width, height, number, palette) {
  const clusters = [[.24, .36], [.74, .28], [.65, .66]];
  return Array.from({ length: number }, (_, i) => {
    const [x, y] = clusters[i % clusters.length];
    return {
      id: i, color: palette[i % palette.length],
      x: x * width + (noise(i + 5) - .5) * Math.min(110, width * .2),
      y: y * height + (noise(i + 71) - .5) * 100,
      vx: 0, vy: 0, history: [], task: null, elapsed: 0, lastPoint: -100,
    };
  });
}

export function stageBounds(task, scroll, width, height) {
  const { x, y, width: w, height: h } = task.rect;
  const left = clamp(x, 12, width - 12);
  const top = clamp(y - scroll, 76, height - 74);
  const right = clamp(x + w, left, width - 8);
  const bottom = clamp(y - scroll + h, top + 1, height - 61);
  return { left, top, right, bottom };
}

export function drawAgent(ctx, agent, time, showGuide, width, height, trailStep) {
  const { color, history, x, y, bounds, task, actionProgress } = agent;
  ctx.strokeStyle = color;
  for (let i = history.length - 1; i > 0; i -= trailStep) {
    const point = history[i], before = history[Math.max(0, i - trailStep)];
    const remaining = 1 - (time - point.t) / 240;
    if (remaining <= 0) break;
    ctx.globalAlpha = remaining * .6;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(before.x, before.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (showGuide && task && bounds && actionProgress !== undefined) {
    const { left, top, right, bottom } = bounds;
    const guideX = mix(left, right, actionProgress), guideY = mix(top, bottom, actionProgress);
    ctx.globalAlpha = .27;
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(left, 65);
    ctx.lineTo(left, height - 62);
    ctx.moveTo(8, top);
    ctx.lineTo(width - 8, top);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = .88;
    if (task.kind === "line") {
      ctx.strokeRect(left, bottom - 1, guideX - left, 1);
    } else if (task.kind === "text") {
      const baseline = mix(top, bottom, .72);
      ctx.beginPath();
      ctx.moveTo(left, baseline);
      ctx.lineTo(guideX, baseline);
      ctx.moveTo(guideX, baseline - 8);
      ctx.lineTo(guideX, baseline + 5);
      ctx.stroke();
    } else {
      ctx.strokeRect(left, top, guideX - left, guideY - top);
      for (const [a, b] of [[left, top], [guideX, top], [left, guideY], [guideX, guideY]]) {
        ctx.fillStyle = color;
        ctx.fillRect(a - 2, b - 2, 4, 4);
      }
    }
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = "#222022";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(1, 14);
  ctx.lineTo(5, 10);
  ctx.lineTo(9, 13);
  ctx.lineTo(11, 11);
  ctx.lineTo(7, 7);
  ctx.lineTo(13, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function advanceFlock(agents, point, width, height, dt) {
  const damping = Math.pow(.92, dt * 60);
  const center = agents.reduce((sum, a) => ({ x: sum.x + a.x, y: sum.y + a.y }), { x: 0, y: 0 });
  center.x /= agents.length;
  center.y /= agents.length;
  const velocities = agents.map((agent) => {
    let sx = 0, sy = 0, ax = 0, ay = 0, count = 0;
    for (const other of agents) {
      const dx = agent.x - other.x, dy = agent.y - other.y;
      const distance = Math.hypot(dx, dy);
      if (!distance || distance > 80) continue;
      ax += other.vx;
      ay += other.vy;
      count++;
      if (distance < 26) {
        sx += dx / distance * (26 - distance);
        sy += dy / distance * (26 - distance);
      }
    }
    return {
      x: clamp(agent.vx * damping + ((point.x - agent.x) * 3 + (center.x - agent.x) * 1.4 + sx * 25 + (ax / (count || 1) - agent.vx) * 1.2) * dt, -500, 500),
      y: clamp(agent.vy * damping + ((point.y - agent.y) * 3 + (center.y - agent.y) * 1.4 + sy * 25 + (ay / (count || 1) - agent.vy) * 1.2) * dt, -500, 500),
    };
  });
  agents.forEach((agent, i) => {
    agent.vx = velocities[i].x;
    agent.vy = velocities[i].y;
    agent.x = clamp(agent.x + agent.vx * dt, 8, width - 16);
    agent.y = clamp(agent.y + agent.vy * dt, 75, height - 70);
  });
}

export function advanceTask(agent, task, time, scroll, width, height) {
  const timing = agent.elapsed;
  const bounds = stageBounds(task, scroll, width, height);
  agent.bounds = bounds;
  if (timing < agent.travel) {
    const progress = smooth(clamp(timing / agent.travel));
    const bend = Math.sin(Math.PI * progress) * agent.bend;
    agent.x = mix(agent.originX, bounds.left, progress);
    agent.y = mix(agent.originY, bounds.top, progress) + bend;
    return { progress: 0, complete: false };
  }
  const action = clamp((timing - agent.travel) / agent.duration);
  const progress = smooth(action);
  agent.x = mix(bounds.left, bounds.right, progress);
  agent.y = task.kind === "text" ? mix(bounds.top, bounds.bottom, .72) :
    task.kind === "line" ? bounds.bottom : mix(bounds.top, bounds.bottom, progress);
  agent.actionProgress = progress;
  if (time - agent.lastPoint > 140) agent.lastPoint = time - 25;
  return { progress, complete: timing >= agent.travel + agent.duration + 85 };
}
