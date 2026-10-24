import { CatmullRomCurve3, Vector3 } from "three";
// The room stays still. Position and look target follow independent curves.
export const ROOM_VIEWS = [
  { position: [1.8, 2.5, 7], target: [0.4, 1.4, -1.4] },
  { position: [1.1, 1.85, 1.1], target: [-1.65, 1.4, -2.8] },
  { position: [0.8, 1.9, 1.35], target: [3.1, 1.85, -2.85] },
  { position: [2.5, 1.7, 3.6], target: [-2.5, 0.9, 0.55] },
  { position: [1.8, 2.5, 7], target: [0.4, 1.4, -1.4] },
  { position: [0.3, 1.8, 0.4], target: [-1.4, 1.4, -2.8] },
  { position: [2.8, 1.8, 0.4], target: [2.1, 2.2, -3.8] },
  { position: [4, 2, 0.5], target: [3.5, 2.2, -3.8] },
  { position: [1.6, 1.65, 3.1], target: [-2.8, 1, 0.5] },
  { position: [1.8, 2.5, 7], target: [0.4, 1.4, -1.4] },
];
export const roomPositionCurve = new CatmullRomCurve3(
  ROOM_VIEWS.map((v) => new Vector3(...v.position)),
  false,
  "centripetal",
);
export const roomTargetCurve = new CatmullRomCurve3(
  ROOM_VIEWS.map((v) => new Vector3(...v.target)),
  false,
  "centripetal",
);
