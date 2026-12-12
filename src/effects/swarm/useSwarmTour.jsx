import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const initial = { phase: "preparing", paused: false, built: 0, total: 0, agents: 0, capacity: 0 };
const phaseText = {
  en: { preparing: "Measuring the page", intro: "Crew arriving", build: "Building the page", gather: "Build complete", return: "Back to the opening", flock: "Ready to explore" },
  vi: { preparing: "Đo bố cục", intro: "Điều phối con trỏ", build: "Đang dựng trang", gather: "Đã dựng xong", return: "Trở về đầu trang", flock: "Sẵn sàng trải nghiệm" },
};

export function useSwarmTour(reducedMotion, language) {
  const root = useRef(null), canvas = useRef(null), replay = useRef(null);
  const instance = useRef(null), stopCurrent = useRef(null), armed = useRef(0);
  const entryChecked = useRef(false), focusOnStart = useRef(false);
  const vi = language === "vi";
  const enabled = !reducedMotion && new URLSearchParams(location.search).get("swarm") !== "off";
  const [status, setStatus] = useState(null);
  const [speed, setSpeed] = useState(1), [autoScroll, setAutoScroll] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const options = useRef({ speed, autoScroll });
  const [ticket, setTicket] = useState(0);

  const launch = useCallback((focusControls) => {
    if (!enabled || armed.current) return;
    focusOnStart.current = focusControls;
    armed.current = ++session;
    setStatus(initial);
    setHasRun(true);
    setTicket(armed.current);
  }, [enabled]);

  useLayoutEffect(() => {
    if (entryChecked.current) return;
    entryChecked.current = true;
    if (!location.hash || location.hash === "#home") launch(false);
  }, [launch]);

  function start() {
    launch(true);
  }

  function stop() {
    stopCurrent.current?.("skip");
  }

  useEffect(() => {
    if (!ticket || !enabled || ticket !== armed.current) return;
    let tour;
    const abort = new AbortController();
    const finish = () => {
      if (abort.signal.aborted) return;
      abort.abort();
      if (ticket !== armed.current) return;
      const restoreFocus = document.activeElement?.closest(".swarm-hud");
      armed.current = 0;
      instance.current = null;
      stopCurrent.current = null;
      setStatus(null);
      if (restoreFocus) {
        requestAnimationFrame(() => {
          if (!armed.current && document.activeElement === document.body) {
            (replay.current || root.current)?.focus({ preventScroll: true });
          }
        });
      }
    };
    const stopTour = (reason) => {
      if (tour) tour.stop(reason);
      else finish(reason);
    };
    stopCurrent.current = stopTour;
    const escape = (event) => { if (!tour && event.key === "Escape") finish(); };
    const interrupt = (event) => {
      if (event.pointerType === "touch" && !options.current.autoScroll) return;
      if (!tour && event.target instanceof Element && !event.target.closest(".swarm-hud")) finish();
    };
    window.addEventListener("keydown", escape, { signal: abort.signal });
    window.addEventListener("pointerdown", interrupt, { signal: abort.signal });
    window.addEventListener("focusin", interrupt, { signal: abort.signal });
    import("./tour").then(async ({ createTour, loadTourResources }) => {
      if (abort.signal.aborted) return;
      await loadTourResources(root.current, abort.signal);
      if (abort.signal.aborted || !canvas.current) return;
      tour = createTour({
        root: root.current,
        canvas: canvas.current,
        ...options.current,
        onStatus: setStatus,
        onFinish: finish,
        onAutoScrollChange(next) {
          options.current.autoScroll = next;
          setAutoScroll(next);
        },
      });
      instance.current = tour;
      if (!tour) finish();
      else if (focusOnStart.current && document.activeElement?.matches(".editorial-tour-button, body")) {
        document.querySelector(".swarm-live")?.focus({ preventScroll: true });
      }
    }).catch(finish);
    return () => stopTour("cleanup");
  }, [ticket, enabled, language]);

  const hasActiveTour = status && enabled;
  const controls = hasActiveTour ? (
    <>
      <canvas ref={canvas} className="swarm-canvas" aria-hidden="true" />
      <div className="swarm-hud" data-phase={status.phase} data-paused={status.paused} role="region" aria-label={vi ? "Điều khiển Swarm" : "Swarm controls"}>
        <div className="swarm-progress" role="progressbar" aria-label={vi ? "Tiến độ dựng trang" : "Page build progress"} aria-valuemin={0} aria-valuemax={status.total || 1} aria-valuenow={status.built}>
          <span style={{ width: `${status.total ? status.built / status.total * 100 : 0}%` }} />
        </div>
        <div className="swarm-info">
          <span className="swarm-status" role="status">{status.waitingForScroll && !status.paused
            ? (vi ? "Cuộn để dựng phần tiếp theo" : "Scroll to build the next section")
            : phaseText[vi ? "vi" : "en"][status.phase]}</span>
          <span className="mono swarm-count">{status.built}/{status.total} <span>{vi ? "lớp" : "layers"}</span> · {status.agents}/{status.capacity} <span>cursor</span></span>
        </div>
        <div className="swarm-actions">
          <label><span className="sr-only">{vi ? "Tốc độ" : "Speed"}</span>
            <select value={speed} onChange={(event) => {
              const next = Number(event.target.value);
              options.current.speed = next;
              setSpeed(next);
              instance.current?.setSpeed(next);
            }}>
              {[.5, 1, 2, 3].map(rate => <option key={rate} value={rate}>{rate}×</option>)}
            </select>
          </label>
          <button type="button" aria-pressed={autoScroll} onClick={() => {
            const next = !autoScroll;
            if (instance.current) instance.current.setAutoScroll(next);
            else {
              options.current.autoScroll = next;
              setAutoScroll(next);
            }
          }}>{vi ? "Tự cuộn" : "Auto-scroll"}</button>
          <button type="button" disabled={status.phase === "preparing"} onClick={() => instance.current?.setPaused(!status.paused)}>
            {status.paused ? (vi ? "Tiếp tục" : "Resume") : (vi ? "Tạm dừng" : "Pause")}
          </button>
          <button className="swarm-live" type="button" onClick={stop}>{vi ? "Xem trang ngay" : "Go Live"}</button>
        </div>
      </div>
    </>
  ) : enabled && hasRun ? (
    <button type="button" className="swarm-replay" ref={replay} onClick={start}>{vi ? "Phát lại Swarm" : "Replay Swarm"}</button>
  ) : null;
  return { enabled, root, start, controls, preparing: hasActiveTour && status.phase === "preparing" };
}

let session = 0;
