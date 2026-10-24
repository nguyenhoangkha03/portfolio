import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MathUtils, Vector3, ACESFilmicToneMapping } from "three";
import { useJourney } from "../../contexts/JourneyContext";
import { useTheme } from "../../contexts/ThemeContext";
import { ROOM_VIEWS, roomPositionCurve, roomTargetCurve } from "./cameraRoute";
import AtelierRoom from "./AtelierRoom";
function CameraRig({ scene, reducedMotion, mobile, eco, onSlow }) {
  const { camera, invalidate, gl, setDpr, size } = useThree();
  const point = useMemo(() => new Vector3(), []),
    targetPoint = useMemo(() => new Vector3(), []);
  const target = useRef(new Vector3(...ROOM_VIEWS[0].target));
  const smooth = useRef(0),
    deadline = useRef(0),
    initialized = useRef(false);
  const stats = useRef({
    time: 0,
    count: 0,
    warmup: 20,
    slow: 0,
    wasMoving: false,
  });
  useEffect(() => {
    const wake = () => {
      deadline.current = performance.now() + 1800;
      invalidate();
    };
    const pointer = () => {
      if (!eco && !mobile && !reducedMotion) wake();
    };
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });
    window.addEventListener("pointermove", pointer, { passive: true });
    document.addEventListener("visibilitychange", wake);
    wake();
    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [invalidate, mobile, eco, reducedMotion]);
  useEffect(() => {
    const width = size.width,
      height = size.height;
    camera.setViewOffset(
      width,
      height,
      mobile ? 0 : -width * 0.08,
      mobile ? height * 0.08 : 0,
      width,
      height,
    );
    camera.fov = mobile ? 64 : 48;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, gl, invalidate, mobile, size.width, size.height]);
  useFrame((state, delta) => {
    // Reduced motion holds an overview; Eco still follows the complete scroll route.
    const desired = reducedMotion
      ? 0
      : MathUtils.clamp(scene.current.step, 0, ROOM_VIEWS.length - 1);
    const dt = Math.min(delta, 0.1);
    smooth.current =
      initialized.current && !reducedMotion
        ? MathUtils.damp(smooth.current, desired, 6, dt)
        : desired;
    const progress = smooth.current / (ROOM_VIEWS.length - 1);
    roomPositionCurve.getPoint(progress, point);
    roomTargetCurve.getPoint(progress, targetPoint);
    if (mobile) {
      point.sub(targetPoint).multiplyScalar(1.15).add(targetPoint);
    }
    if (!eco && !mobile && !reducedMotion) {
      point.x += scene.current.pointer.x * 0.075;
      point.y -= scene.current.pointer.y * 0.045;
    }
    const blend =
      initialized.current && !reducedMotion ? 1 - Math.exp(-7 * dt) : 1;
    camera.position.lerp(point, blend);
    target.current.lerp(targetPoint, blend);
    camera.lookAt(target.current);
    initialized.current = true;
    const moving =
      Math.abs(desired - smooth.current) > 0.0005 ||
      camera.position.distanceToSquared(point) > 0.000001 ||
      target.current.distanceToSquared(targetPoint) > 0.000001;
    if (
      !document.hidden &&
      !reducedMotion &&
      (moving || performance.now() < deadline.current)
    )
      invalidate();
    state.gl.domElement.dataset.roomStep = smooth.current.toFixed(3);
    // Only evaluate sustained frames during actual motion, not time spent idle.
    const sample = stats.current;
    if (!moving || document.hidden) {
      sample.time = 0;
      sample.count = 0;
      sample.wasMoving = false;
      return;
    }
    // Skip the first frame after idle, but include genuinely slow consecutive frames.
    if (!sample.wasMoving || delta > 1) {
      sample.wasMoving = true;
      return;
    }
    if (sample.warmup-- <= 0 && moving && !document.hidden) {
      sample.time += delta;
      sample.count++;
      if (sample.time > 2) {
        const fps = sample.count / sample.time;
        sample.slow = fps < 40 ? sample.slow + 1 : 0;
        if (sample.slow >= 2) {
          setDpr(Math.max(0.75, gl.getPixelRatio() - 0.25));
          if (fps < 27) onSlow();
          sample.slow = 0;
        }
        sample.time = 0;
        sample.count = 0;
      }
    }
  });
  return null;
}
export default function SpatialScene({ onReady, onProgress, onUnavailable }) {
  const { scene, reducedMotion, quality, activeSection } = useJourney();
  const { theme } = useTheme();
  const { progress } = useProgress();
  const [roomReady, setRoomReady] = useState(false);
  const [visible, setVisible] = useState(!document.hidden),
    [lost, setLost] = useState(false),
    [slow, setSlow] = useState(false);
  const [mobile, setMobile] = useState(
    () => matchMedia("(max-width:799px)").matches,
  );
  const constrained =
    (navigator.hardwareConcurrency || 8) <= 4 ||
    (navigator.deviceMemory || 8) <= 4 ||
    navigator.connection?.saveData;
  const eco = quality === "eco" || slow;
  const low = mobile || constrained || quality === "eco";
  const handleRoomReady = useCallback(() => {
    setRoomReady(true);
    onReady();
  }, [onReady]);
  useEffect(() => {
    onProgress(progress);
  }, [onProgress, progress]);
  useEffect(() => {
    if (lost) onUnavailable();
  }, [lost, onUnavailable]);
  useEffect(() => {
    const visibility = () => setVisible(!document.hidden);
    const media = matchMedia("(max-width:799px)");
    const resize = () => setMobile(media.matches);
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", resize);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", resize);
      delete document.documentElement.dataset.webgl;
    };
  }, []);
  if (lost) return null;
  return (
    <div className="spatial-canvas">
      <Canvas
        camera={{
          position: ROOM_VIEWS[0].position,
          fov: 48,
          near: 0.1,
          far: 60,
        }}
        shadows="soft"
        dpr={low ? 1 : Math.min(devicePixelRatio, 1.5)}
        frameloop={
          !roomReady
            ? "always"
            : visible && (activeSection === "home" || activeSection === "studio")
              ? "demand"
              : "never"
        }
        gl={{ alpha: true, antialias: true, powerPreference: "default" }}
        fallback={null}
        onCreated={({ gl }) => {
          gl.setClearColor(0, 0);
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.domElement.addEventListener(
            "webglcontextlost",
            (event) => {
              event.preventDefault();
              delete document.documentElement.dataset.webgl;
              setLost(true);
            },
            { once: true },
          );
        }}
      >
        <CameraRig
          scene={scene}
          reducedMotion={reducedMotion}
          mobile={mobile}
          eco={eco}
          onSlow={() => setSlow(true)}
        />
        <Suspense fallback={null}>
          <AtelierRoom
            dark={theme === "dark"}
            low={low}
            onReady={handleRoomReady}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
