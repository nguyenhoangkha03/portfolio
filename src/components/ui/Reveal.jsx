import { motion as Motion } from "framer-motion";
import { useJourney } from "../../contexts/JourneyContext";
export default function Reveal({ children, className = "", delay = 0 }) {
  const { reducedMotion } = useJourney();
  return (
    <Motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: reducedMotion ? 0 : 0.75,
        delay: reducedMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </Motion.div>
  );
}
