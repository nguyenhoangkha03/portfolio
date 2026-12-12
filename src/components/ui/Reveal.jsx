import { motion as Motion } from "framer-motion";

export default function Reveal({ children, className = "", delay = 0, swarm }) {

  return (
    <Motion.div
      className={className}
      data-swarm={swarm}
      initial={false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.25,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </Motion.div>
  );
}
