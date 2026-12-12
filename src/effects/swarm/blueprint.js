export function captureLayers(root, height) {
  const nodes = [...root.querySelectorAll("[data-swarm]")];
  const byElement = new Map();
  const groups = [];
  const topMargin = Math.min(138, height * .22);
  let group;
  for (const [id, element] of nodes.entries()) {
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height || getComputedStyle(element).visibility === "hidden") continue;
    const rect = { x: box.left + window.scrollX, y: box.top + window.scrollY, width: box.width, height: box.height };
    const section = element.closest("main > section")?.id;
    const parent = byElement.get(element.parentElement.closest("[data-swarm]"));
    const anchor = Math.max(0, rect.y - topMargin);
    const fitsOpening = section === "home" && group?.anchor === 0 && rect.y + rect.height <= height - 74;
    const needsScroll = group && !parent && !fitsOpening && rect.y > group.anchor + height * .77;
    if (!group || section !== group.section || needsScroll) {
      group = { anchor: groups.length === 0 && section === "home" ? 0 : anchor, section, tasks: [] };
      groups.push(group);
    }
    const task = { id, element, rect, parent, kind: element.dataset.swarm, state: "pending" };
    (parent?.group || group).tasks.push(task);
    task.group = parent?.group || group;
    byElement.set(element, task);
  }
  return groups;
}

export function concealLayer(task) {
  task.element.setAttribute("data-swarm-state", "waiting");
}

export function showLayer(task, progress) {
  if (task.state === "assigned") {
    task.state = "building";
    task.element.setAttribute("data-swarm-state", "building");
  }
  task.element.style.setProperty("--swarm-reveal", `${(1 - progress) * 100}%`);
  if (task.kind === "image") {
    const media = Math.max(0, (progress - .38) / .62);
    task.element.style.setProperty("--swarm-media", `${media * 100}%`);
  }
}

export function restoreLayer(task) {
  task.element.removeAttribute("data-swarm-state");
  task.element.style.removeProperty("--swarm-reveal");
  if (task.kind === "image") task.element.style.removeProperty("--swarm-media");
}
