import { useRef } from "react";
import { useJourney } from "../../contexts/JourneyContext";

export default function Tilt({ children, className = "" }) {
  const element = useRef();
  const { reducedMotion, quality } = useJourney();
  const reset = () => {
    element.current.style.setProperty("--rx", "0deg");
    element.current.style.setProperty("--ry", "0deg");
  };
  const move = (event) => {
    if (reducedMotion || quality === "eco" || event.pointerType !== "mouse")
      return;
    const rect = element.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    element.current.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
    element.current.style.setProperty("--ry", `${(x - 0.5) * 8}deg`);
    element.current.style.setProperty("--mx", `${x * 100}%`);
    element.current.style.setProperty("--my", `${y * 100}%`);
  };
  return (
    <div
      ref={element}
      className={`tilt ${className}`}
      onPointerMove={move}
      onPointerLeave={reset}
    >
      {children}
    </div>
  );
}
