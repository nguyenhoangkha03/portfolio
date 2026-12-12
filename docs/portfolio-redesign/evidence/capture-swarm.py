"""Capture the 1x tour and measure animation frames in separate Chrome runs."""
import argparse
import json
from pathlib import Path
from statistics import median
import subprocess
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

EVIDENCE = Path(__file__).parent
TRACE = """
() => {
  const root = document.getElementById("main-content");
  const trace = window.tourTrace = {
    phases: {}, layers: {}, frames: [], longTasks: [], maxScroll: 0,
    viewport: [innerWidth, innerHeight], dpr: devicePixelRatio
  };
  const longTasks = new PerformanceObserver((list) => {
    for (const {startTime, duration} of list.getEntries()) {
      trace.longTasks.push([startTime, duration]);
    }
  });
  longTasks.observe({type: "longtask", buffered: true});
  const targets = new MutationObserver((records) => {
    for (const {target, oldValue} of records) {
      if (oldValue !== "waiting" || target.dataset.swarmState !== "building") continue;
      const section = target.closest("main > section").id;
      const kind = target.dataset.swarm;
      trace.layers[section + "." + kind] ??= performance.now();
    }
  });
  targets.observe(root, {
    subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["data-swarm-state"]
  });
  let hud, canvas, last;
  function frame(now) {
    if (root.hasAttribute("data-swarm-active")) {
      hud ??= document.querySelector(".swarm-hud");
      canvas ??= document.querySelector(".swarm-canvas");
      trace.canvasRatio = canvas.width / innerWidth;
      trace.start ??= now;
      if (last !== undefined) trace.frames.push(now - last);
      last = now;
      if (hud.dataset.phase !== "preparing") trace.phases[hud.dataset.phase] ??= now;
      trace.maxScroll = Math.max(trace.maxScroll, window.scrollY);
      trace.layersBuilt = +hud.querySelector("[role=progressbar]").getAttribute("aria-valuenow");
    } else if (trace.start !== undefined) {
      trace.finish = now;
      trace.finalScroll = window.scrollY;
      targets.disconnect();
      return;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
"""


def start(page, url, speed):
    page.goto(url.split("#", 1)[0] + "#main-content", wait_until="networkidle")
    page.evaluate(TRACE)
    page.locator(".editorial-tour-button").click()
    hud = page.locator(".swarm-hud")
    hud.get_by_role("button", name="Auto-scroll").click()
    if speed != 1:
        hud.locator("select").select_option(str(speed))
    page.wait_for_function("window.tourTrace.start !== undefined")
    return hud


def completed(page):
    page.wait_for_function("window.tourTrace.finish !== undefined", timeout=120000)
    trace = page.evaluate("window.tourTrace")
    assert {"build", "gather", "return", "flock"} <= trace["phases"].keys(), trace["phases"]
    return trace


def measure(browser, url, label, viewport, speed, **options):
    page = browser.new_page(viewport=viewport, locale="en", **options)
    try:
        start(page, url, speed)
        trace = completed(page)
    finally:
        page.close()
    origin = trace["start"]
    frames = sorted(trace["frames"])
    elapsed = trace["finish"] - origin
    return {
        "profile": label, "viewport": trace["viewport"], "device_pixel_ratio": trace["dpr"],
        "canvas_final_scale": round(trace["canvasRatio"], 2),
        "speed": speed, "layers": trace["layersBuilt"], "seconds": round(elapsed / 1000, 2),
        "phase_start_seconds": {k: round((v - origin) / 1000, 2) for k, v in trace["phases"].items()},
        "first_layer_by_section_and_kind_seconds": {k: round((v - origin) / 1000, 2) for k, v in trace["layers"].items()},
        "mean_fps": round(len(frames) / elapsed * 1000, 1),
        "frame_interval_p50_ms": round(median(frames), 2),
        "frame_interval_p95_ms": round(frames[int(.95 * (len(frames) - 1))], 2),
        "frames_over_25_ms": sum(interval > 25 for interval in frames),
        "long_tasks": [
            {"at_seconds": round((at - origin) / 1000, 2), "duration_ms": duration}
            for at, duration in trace["longTasks"] if origin <= at <= trace["finish"]
        ],
        "max_scroll_px": trace["maxScroll"], "final_scroll_px": trace["finalScroll"],
    }


def record(browser, url, viewport):
    with TemporaryDirectory(prefix="portfolio-swarm-recording-") as temp:
        context = browser.new_context(
            viewport=viewport, locale="en",
            record_video_dir=temp, record_video_size=viewport,
        )
        page = context.new_page()
        video = page.video
        start(page, url, 1)
        completed(page)
        page.wait_for_timeout(800)
        context.close()
        subprocess.run(
            ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(video.path()),
             "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
             "-movflags", "+faststart", str(EVIDENCE / "implementation-tour-1x.mp4")],
            check=True,
        )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:5190/")
    parser.add_argument("--mode", choices=("measure", "record"), required=True)
    args = parser.parse_args()
    desktop = {"width": 1440, "height": 900}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        if args.mode == "record":
            record(browser, args.url, desktop)
        else:
            runs = [
                ("desktop", desktop, 1, {}),
                ("desktop", desktop, 2, {}),
                ("mobile emulation", {"width": 390, "height": 844}, 1,
                 {"is_mobile": True, "has_touch": True, "device_scale_factor": 2}),
            ]
            report = {"browser": browser.version, "url": args.url, "environment": "Headless Chrome, local production preview, AMD Ryzen 5 5500U / Radeon Graphics", "runs": []}
            for title, viewport, speed, options in runs:
                result = measure(browser, args.url, title, viewport, speed, **options)
                report["runs"].append(result)
                print(json.dumps(result, ensure_ascii=False))
                (EVIDENCE / "implementation-tour-metrics.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
        browser.close()


if __name__ == "__main__":
    main()
