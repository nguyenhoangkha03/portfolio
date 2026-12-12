import { captureLayers, concealLayer, restoreLayer, showLayer } from "./blueprint";
import { advanceFlock, advanceTask, agentsFor, clamp, drawAgent, noise, smooth } from "./motion";

const palette = ["#ffba83", "#9ed6f6", "#ede6d9", "#b3d8b7", "#efaeaf", "#c5b8ec"];
const actionTimes = { line: 310, box: 610, image: 690, text: 510 };

export async function loadTourResources(root, signal) {
  const portrait = root.querySelector("#home img");
  let timer, release;
  const deadline = new Promise((resolve) => {
    release = resolve;
    timer = setTimeout(resolve, 1400);
  });
  signal.addEventListener("abort", release, { once: true });
  try {
    await Promise.race([Promise.allSettled([document.fonts?.ready, portrait?.decode()]), deadline]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", release);
  }
}

export function createTour({ root, canvas, speed, autoScroll, onStatus, onFinish }) {
  const groups = captureLayers(root, innerHeight);
  const tasks = groups.flatMap(group => group.tasks);
  const ctx = canvas.getContext("2d");
  if (!ctx || !tasks.length) return null;

  const width = innerWidth, height = innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, width < 650 ? 1 : 1.5);
  let sampleTime = 0, sampleFrames = 0;

  function sizeCanvas() {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function trackFrame(duration) {
    if (dpr <= .65) return;
    sampleFrames++;
    sampleTime += duration;
    if (sampleTime < 1200) return;
    if (sampleTime / sampleFrames > 28) {
      dpr = Math.max(.65, dpr * .75);
      sizeCanvas();
    }
    sampleTime = sampleFrames = 0;
  }
  const agents = agentsFor(width, height, width < 650 ? 5 : 12, palette);
  let phase = "intro", paused = false, frame = 0, current = 0, built = 0;
  let elapsed = 0, phaseTime = 0, last = 0, lastHud = -300, closed = false;
  let scroll = null, previousScroll = window.scrollY, scrollLocked = false;
  let pointer = { x: width * .62, y: height * .42 };
  const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - height);

  function emit() {
    onStatus({ phase, paused, built, total: tasks.length, agents: agents.filter(a => a.task).length, capacity: agents.length });
  }

  function moveScroll(target, duration, delay = 0) {
    scroll = { from: window.scrollY, target: clamp(target, 0, maxScroll()), start: elapsed + delay, duration };
    scrollLocked = true;
  }

  function changePhase(next) {
    phase = next;
    phaseTime = elapsed;
    emit();
  }

  function close(reason = "complete") {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame);
    for (const task of tasks) restoreLayer(task);
    root.removeAttribute("data-swarm-active");
    ctx.clearRect(0, 0, width, height);
    events.abort();
    onFinish(reason);
  }

  function updateScroll() {
    if (!scroll || elapsed < scroll.start) return;
    const progress = clamp((elapsed - scroll.start) / scroll.duration);
    window.scrollTo({ top: scroll.from + (scroll.target - scroll.from) * smooth(progress), behavior: "instant" });
    previousScroll = window.scrollY;
    if (progress === 1) {
      scroll = null;
      scrollLocked = false;
    }
  }

  function claimTasks(group) {
    const ready = group.tasks.filter(task => task.state === "pending" && (!task.parent || task.parent.state === "done"));
    for (const agent of agents) {
      if (agent.task || !ready.length) continue;
      const task = ready.shift();
      task.state = "assigned";
      agent.task = task;
      agent.originX = agent.x;
      agent.originY = agent.y;
      agent.elapsed = 0;
      agent.actionProgress = undefined;
      agent.travel = 270 + noise(task.id + 11) * 245;
      agent.bend = (noise(agent.id + task.id * 3) - .5) * 123;
      agent.duration = (actionTimes[task.kind] ?? 460) + noise(task.id + 29) * 155;
    }
  }

  function work(dt) {
    const group = groups[current];
    if (!group || scroll) return;
    const pageY = window.scrollY;
    if (!autoScroll && !group.tasks.some(task => task.rect.y < pageY + height - 100 && task.rect.y + task.rect.height > pageY + 72)) return;
    claimTasks(group);
    for (const agent of agents) {
      if (!agent.task) continue;
      const task = agent.task;
      agent.elapsed += dt;
      const { progress, complete } = advanceTask(agent, task, elapsed, pageY, width, height);
      if (progress > 0) showLayer(task, progress);
      if (complete) {
        restoreLayer(task);
        task.state = "done";
        agent.task = null;
        agent.actionProgress = undefined;
        built++;
      }
    }
    if (group.tasks.every(task => task.state === "done")) {
      if (current + 1 < groups.length) {
        current++;
        if (autoScroll) {
          const next = groups[current];
          const heroComplete = group.section === "home" && next.section === "projects";
          moveScroll(next.anchor, 630, heroComplete ? 1050 : 0);
        }
        return;
      }
      changePhase("gather");
    }
  }

  function tick(now) {
    if (closed) return;
    try {
      const frameTime = !last || paused || document.hidden ? 0 : now - last;
      last = now;
      const dt = Math.min(frameTime, 250) * speed;
      if (!dt) {
        frame = requestAnimationFrame(tick);
        return;
      }
      trackFrame(frameTime);
      elapsed += dt;
      const flockStep = Math.min(dt, 120) / 1000;
      ctx.clearRect(0, 0, width, height);
      updateScroll();
      switch (phase) {
        case "intro":
          advanceFlock(agents, { x: width * .5, y: height * .4 }, width, height, flockStep);
          if (elapsed - phaseTime >= 650) changePhase("build");
          break;
        case "build":
          work(dt);
          break;
        case "gather":
          advanceFlock(agents, { x: width * .51, y: height * .39 }, width, height, flockStep);
          if (elapsed - phaseTime >= 1250) {
            changePhase(autoScroll ? "return" : "flock");
            if (autoScroll) moveScroll(0, clamp(window.scrollY * .85, 3600, 8500));
          }
          break;
        case "return":
          advanceFlock(agents, { x: width * .7, y: height * .36 }, width, height, flockStep);
          if (!scroll) changePhase("flock");
          break;
        case "flock":
          advanceFlock(agents, pointer, width, height, flockStep);
          if (elapsed - phaseTime > 1600) {
            close();
            return;
          }
          break;
      }
      for (const agent of agents) {
        if (elapsed - agent.lastPoint >= 22) {
          agent.history.push({ x: agent.x, y: agent.y, t: elapsed });
          if (agent.history.length > 12) agent.history.shift();
          agent.lastPoint = elapsed;
        }
        if (agent.task || phase !== "build" || scroll) drawAgent(ctx, agent, elapsed, phase === "build", width, height, dpr < 1 ? 2 : 1);
      }
      if (elapsed > 150000) {
        close("unavailable");
        return;
      }
      if (now - lastHud >= 155) {
        lastHud = now;
        emit();
      }
      frame = requestAnimationFrame(tick);
    } catch {
      close("unavailable");
    }
  }

  const events = new AbortController();
  const capture = { capture: true, signal: events.signal };
  const passive = { passive: true, signal: events.signal };
  const onPageInput = (event) => {
    if (event.target instanceof Element && !event.target.closest(".swarm-hud")) {
      if (event.pointerType === "touch" && !autoScroll) return;
      close("interrupted");
    }
  };
  window.addEventListener("pointerdown", onPageInput, capture);
  window.addEventListener("focusin", onPageInput, capture);
  window.addEventListener("resize", () => close("interrupted"), passive);
  document.addEventListener("visibilitychange", () => { last = 0; }, passive);
  const interruptScroll = () => { if (autoScroll) close("interrupted"); };
  window.addEventListener("wheel", interruptScroll, passive);
  window.addEventListener("touchmove", interruptScroll, passive);
  window.addEventListener("scroll", () => {
    if (!scrollLocked && Math.abs(window.scrollY - previousScroll) > 4 && autoScroll) close("interrupted");
  }, passive);
  window.addEventListener("pointermove", (event) => {
    pointer = { x: event.clientX, y: event.clientY };
  }, passive);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close("skip");
    else if (autoScroll && ["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"].includes(event.key) && !event.target.closest?.(".swarm-hud")) close("interrupted");
  }, capture);

  sizeCanvas();
  tasks.forEach(concealLayer);
  root.setAttribute("data-swarm-active", "");
  if (autoScroll) moveScroll(groups[0].anchor, Math.abs(window.scrollY - groups[0].anchor) > 20 ? 620 : 1);
  emit();
  frame = requestAnimationFrame(tick);

  return {
    stop: close,
    setSpeed(next) { speed = next; },
    setPaused(next) {
      paused = next;
      last = 0;
      emit();
    },
    setAutoScroll(next) {
      autoScroll = next;
      if (!autoScroll) {
        scroll = null;
        scrollLocked = false;
      } else if (phase === "build") moveScroll(groups[current].anchor, 630);
    },
  };
}
