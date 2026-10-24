import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BakeShadows,
  ContactShadows,
  Environment,
  useEnvironment,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import {
  Box3,
  CanvasTexture,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

const ROOT = "/studio/";
// Choose once at load: resizing or toggling Eco must not double GPU texture residency.
const SMALL_ASSETS =
  matchMedia("(max-width:799px)").matches ||
  navigator.connection?.saveData ||
  (navigator.deviceMemory || 8) <= 4;
const MODEL_ROOT = `${ROOT}${SMALL_ASSETS ? "mobile/" : ""}`;
const MODELS = [
  "modern_arm_chair_01",
  "modern_coffee_table_01",
  "potted_plant_02",
  "desk_lamp_arm_01",
  "classic_laptop",
  "sofa_02",
  "book_encyclopedia_set_01",
  "ceramic_vase_03",
];

function Asset({ name, position, rotation = 0, scale = 1 }) {
  const { scene } = useGLTF(`${MODEL_ROOT}${name}.glb`, false, true);
  const object = useMemo(() => {
    const result = clone(scene);
    const bounds = new Box3().setFromObject(result);
    const center = bounds.getCenter(new Vector3());
    result.position.set(-center.x, -bounds.min.y, -center.z);
    result.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = true;
      }
    });
    return result;
  }, [scene]);
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <primitive object={object} dispose={null} />
    </group>
  );
}

function useSurface(name, repeat, color = "white", normalStrength = 1) {
  const surface =
    SMALL_ASSETS && name === "wood_floor" ? "wood_floor_mobile" : name;
  const [sourceColor, sourceNormal, sourceRough] = useTexture([
    `${ROOT}${surface}_diff.webp`,
    `${ROOT}${surface}_nor_gl.webp`,
    `${ROOT}${surface}_rough.webp`,
  ]);
  const [repeatX, repeatY] = repeat;
  const material = useMemo(() => {
    const textures = [sourceColor, sourceNormal, sourceRough].map(
      (source, i) => {
        const texture = source.clone();
        texture.wrapS = texture.wrapT = RepeatWrapping;
        texture.repeat.set(repeatX, repeatY);
        texture.anisotropy = 4;
        if (i === 0) texture.colorSpace = SRGBColorSpace;
        texture.needsUpdate = true;
        return texture;
      },
    );
    const result = new MeshStandardMaterial({
      color,
      map: textures[0],
      normalMap: textures[1],
      roughnessMap: textures[2],
      roughness: 0.88,
    });
    result.normalScale.setScalar(normalStrength);
    return result;
  }, [
    sourceColor,
    sourceNormal,
    sourceRough,
    repeatX,
    repeatY,
    color,
    normalStrength,
  ]);
  useEffect(
    () => () => {
      material.map.dispose();
      material.normalMap.dispose();
      material.roughnessMap.dispose();
      material.dispose();
    },
    [material],
  );
  return material;
}
function Solid({
  position,
  size,
  material,
  color = "#282b2a",
  radius = 0.012,
  ...props
}) {
  const [width, height, depth] = size;
  const geometry = useMemo(
    () => new RoundedBoxGeometry(width, height, depth, 2, radius),
    [width, height, depth, radius],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh
      position={position}
      geometry={geometry}
      material={material}
      castShadow
      receiveShadow
      {...props}
    >
      {!material && <meshStandardMaterial color={color} roughness={0.65} />}
    </mesh>
  );
}
function Art({ url, position, width = 1.04, height = 1.38 }) {
  const source = useTexture(url);
  const map = useMemo(() => {
    const texture = source.clone();
    texture.colorSpace = SRGBColorSpace;
    const a = source.image.width / source.image.height,
      b = width / height;
    if (a > b) {
      texture.repeat.x = b / a;
      texture.offset.x = (1 - b / a) / 2;
    } else {
      texture.repeat.y = a / b;
      texture.offset.y = (1 - a / b) / 2;
    }
    texture.needsUpdate = true;
    return texture;
  }, [source, width, height]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <group position={position}>
      <Solid
        position={[0, 0, 0]}
        size={[width + 0.13, height + 0.13, 0.07]}
        color="#292923"
      />
      <Solid
        position={[0, 0, 0.04]}
        size={[width + 0.05, height + 0.05, 0.012]}
        color="#eee8d9"
        radius={0.002}
      />
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
    </group>
  );
}
function Identity() {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 1024, 256);
    ctx.fillStyle = "#b5bcb1";
    ctx.font = "500 104px sans-serif";
    ctx.fillText("Kha.", 36, 125);
    ctx.fillStyle = "#808b80";
    ctx.font = "24px monospace";
    ctx.fillText("DESIGN / CODE / CREATE", 40, 185);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={[-2.1, 2.75, -3.84]}>
      <planeGeometry args={[2.7, 0.675]} />
      <meshBasicMaterial
        map={map}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
function Architecture({ dark }) {
  const floor = useSurface("wood_floor", [3, 3], "#bba68c", 0.65);
  const plaster = useSurface(
    "plastered_wall_04",
    [3, 1.4],
    dark ? "#747a70" : "#b4b4a5",
    0.3,
  );
  const oak = useSurface("wood_table_001", [1.5, 0.7], "#9f8a6e", 0.5);
  const backdrop = useTexture(`${ROOT}venice-view.webp`);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={floor}>
        <planeGeometry args={[10, 9]} />
      </mesh>
      <Solid position={[0, -0.13, 0]} size={[10, 0.25, 9]} color="#342d25" />
      <Solid position={[0, 2, -4]} size={[10, 4, 0.2]} material={plaster} />
      <Solid position={[-5, 2, 0.2]} size={[0.2, 4, 8.5]} material={plaster} />
      <Solid
        position={[0, 0.09, -3.86]}
        size={[10, 0.18, 0.06]}
        color="#484c43"
      />
      <Solid
        position={[-4.86, 0.09, 0]}
        size={[0.06, 0.18, 8]}
        color="#484c43"
      />
      {/* Floor-to-ceiling glazing: the landscape is an authored HDRI photograph, not generated scenery. */}
      <mesh position={[5.08, 2.05, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[8.1, 4.1]} />
        <meshBasicMaterial
          map={backdrop}
          color={dark ? "#b8b6b1" : "#ffffff"}
          toneMapped={false}
        />
      </mesh>
      {[-3.9, -1.9, 0.1, 2.1, 4.1].map((z) => (
        <Solid
          key={z}
          position={[4.98, 2, z]}
          size={[0.11, 4, 0.075]}
          color="#242725"
        />
      ))}
      {[0.08, 2.7, 3.95].map((y) => (
        <Solid
          key={y}
          position={[4.98, y, 0.1]}
          size={[0.13, 0.09, 8.1]}
          color="#242725"
        />
      ))}
      <Solid
        position={[0, 3.96, -1.6]}
        size={[10, 0.18, 5]}
        color={dark ? "#3e4540" : "#92968a"}
      />
      <Solid
        position={[0, 3.78, -3.72]}
        size={[9.5, 0.045, 0.07]}
        color="#b0a382"
      />
      <mesh position={[0, 3.75, -3.7]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.2, 0.045]} />
        <meshBasicMaterial color="#ffdfac" toneMapped={false} />
      </mesh>
      {/* Oak workbench with genuine scanned wood surface. */}
      <Solid
        position={[-1.65, 0.87, -2.85]}
        size={[3.8, 0.1, 1.05]}
        material={oak}
        radius={0.025}
      />
      {[-3.25, -0.05].map((x) => (
        <Solid
          key={x}
          position={[x, 0.42, -2.85]}
          size={[0.1, 0.84, 0.8]}
          color="#1c2523"
        />
      ))}
      <Solid
        position={[-1.65, 0.19, -3.18]}
        size={[3.3, 0.07, 0.07]}
        color="#1c2523"
      />
      {/* A recessed slat panel brings real silhouettes and shadows into the desk corner. */}
      {Array.from({ length: 14 }, (_, i) => (
        <Solid
          key={i}
          position={[-4.55 + i * 0.12, 1.85, -3.8]}
          size={[0.045, 3.5, 0.09]}
          material={oak}
          radius={0.006}
        />
      ))}
      {/* Reading shelves with real book models. */}
      {[1.6, 2.35].map((y) => (
        <Solid
          key={y}
          position={[-4.72, y, 0.3]}
          size={[0.4, 0.055, 3.4]}
          material={oak}
          radius={0.009}
        />
      ))}
      {/* Floating gallery ledge. */}
      <Solid
        position={[2.1, 0.83, -3.55]}
        size={[4.5, 0.12, 0.65]}
        material={oak}
      />
      <Solid
        position={[2.1, 0.42, -3.65]}
        size={[4.4, 0.75, 0.4]}
        color="#292e29"
      />
      {/* Modern display, thin aluminium bezel and stem. */}
      <Solid
        position={[-0.8, 1.49, -3.07]}
        size={[1.24, 0.73, 0.055]}
        color="#171c1b"
      />
      <Solid
        position={[-0.8, 1.08, -3.08]}
        size={[0.055, 0.3, 0.06]}
        color="#747a76"
      />
      <Solid
        position={[-0.8, 0.94, -2.99]}
        size={[0.46, 0.025, 0.3]}
        color="#737873"
      />
      <Art
        url="/nebula-study.webp"
        position={[-0.8, 1.49, -3.025]}
        width={1.16}
        height={0.65}
      />
      {[
        "/nebula-study.webp",
        "/ecommerce.webp",
        "/hospital-management.webp",
      ].map((url, i) => (
        <Art key={url} url={url} position={[0.65 + i * 1.47, 2.25, -3.83]} />
      ))}
      <Identity />
    </>
  );
}
function RoomReady({ onReady }) {
  const { gl, invalidate } = useThree();
  const frames = useRef(0);
  const notification = useRef(0);
  useEffect(() => {
    frames.current = 0;
    gl.shadowMap.needsUpdate = true;
    invalidate();
    return () => {
      cancelAnimationFrame(notification.current);
      delete document.documentElement.dataset.webgl;
    };
  }, [gl, invalidate]);
  useFrame(() => {
    // Let the complete room and its shadows render before revealing the page.
    if (++frames.current !== 2) return;
    notification.current = requestAnimationFrame(() => {
      document.documentElement.dataset.webgl = "ready";
      onReady();
    });
  });
  return null;
}
export default function AtelierRoom({ dark, low, onReady }) {
  return (
    <>
      <Environment
        files={`${ROOT}venice_sunset.hdr`}
        environmentIntensity={dark ? 0.85 : 1.15}
        environmentRotation={[0, 2.2, 0]}
      />
      <ambientLight intensity={0.12} />
      <directionalLight
        position={[5, 7, 3]}
        intensity={dark ? 2.2 : 3}
        color="#ffdfb4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={0.1}
        shadow-camera-far={24}
        shadow-bias={-0.0002}
        shadow-normalBias={0.025}
      />
      <rectAreaLight
        position={[0, 3.65, -3.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        width={8}
        height={0.5}
        intensity={dark ? 4 : 2}
        color="#ffd5a0"
      />
      <Architecture dark={dark} />
      <Asset
        name="sofa_02"
        position={[-3.8, 0.015, 0.35]}
        rotation={Math.PI / 2}
        scale={1.3}
      />
      <Asset
        name="modern_arm_chair_01"
        position={[-1.65, 0.015, -1.45]}
        rotation={Math.PI}
        scale={1.03}
      />
      <Asset
        name="modern_arm_chair_01"
        position={[0.25, 0.015, 1.65]}
        rotation={-0.85}
        scale={1.15}
      />
      <Asset
        name="modern_coffee_table_01"
        position={[-1.8, 0.015, 1.1]}
        rotation={Math.PI / 2}
        scale={1.7}
      />
      <Asset name="potted_plant_02" position={[4, 0.015, -2.3]} scale={2.45} />
      <Asset name="potted_plant_02" position={[3.5, 0.89, -3.5]} scale={0.65} />
      <Asset
        name="desk_lamp_arm_01"
        position={[-3, 0.925, -3]}
        rotation={0.8}
        scale={0.85}
      />
      <Asset
        name="classic_laptop"
        position={[-2, 0.93, -2.75]}
        rotation={0.1}
        scale={0.7}
      />
      <Asset
        name="book_encyclopedia_set_01"
        position={[-4.65, 1.63, -0.3]}
        rotation={Math.PI / 2}
        scale={1.1}
      />
      <Asset
        name="book_encyclopedia_set_01"
        position={[-4.65, 2.38, 0.5]}
        rotation={Math.PI / 2}
        scale={1.1}
      />
      <Asset name="ceramic_vase_03" position={[-1.85, 0.68, 1.1]} scale={0.8} />
      <ContactShadows
        key={`${dark}-${low}`}
        frames={1}
        position={[0, 0.01, 0]}
        scale={[10, 9]}
        opacity={0.5}
        blur={2.5}
        far={4}
        resolution={low ? 256 : 512}
        color="#1b160f"
      />
      <BakeShadows />
      <RoomReady onReady={onReady} />
    </>
  );
}
// Preload local room assets in parallel while the page loader is visible.
MODELS.forEach((name) =>
  useGLTF.preload(`${MODEL_ROOT}${name}.glb`, false, true),
);
[
  SMALL_ASSETS ? "wood_floor_mobile" : "wood_floor",
  "plastered_wall_04",
  "wood_table_001",
].forEach((name) =>
  ["diff", "nor_gl", "rough"].forEach((kind) =>
    useTexture.preload(`${ROOT}${name}_${kind}.webp`),
  ),
);
useTexture.preload(`${ROOT}venice-view.webp`);
useEnvironment.preload({ files: `${ROOT}venice_sunset.hdr` });
