import { motion, useReducedMotion } from "motion/react";

const defaultViewport = {
  once: true,
  amount: 0.2,
};

export function Reveal({
  children,
  className = "",
  delay = 0,
  duration = 0.7,
  direction = "up",
  amount = 0.2,
}) {
  const shouldReduceMotion = useReducedMotion();

  const offsets = {
    up: { x: 0, y: 45 },
    down: { x: 0, y: -45 },
    left: { x: 45, y: 0 },
    right: { x: -45, y: 0 },
    none: { x: 0, y: 0 },
  };

  const offset = offsets[direction] || offsets.up;

  return (
    <motion.div
      className={className}
      initial={
        shouldReduceMotion ? false : { opacity: 0, x: offset.x, y: offset.y }
      }
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{
        ...defaultViewport,
        amount,
      }}
      transition={{
        duration: shouldReduceMotion ? 0 : duration,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = "",
  stagger = 0.12,
  delay = 0,
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={defaultViewport}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: shouldReduceMotion ? 0 : stagger,
            delayChildren: shouldReduceMotion ? 0 : delay,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "", direction = "up" }) {
  const shouldReduceMotion = useReducedMotion();

  const offsets = {
    up: { x: 0, y: 35 },
    down: { x: 0, y: -35 },
    left: { x: 35, y: 0 },
    right: { x: -35, y: 0 },
    none: { x: 0, y: 0 },
  };

  const offset = offsets[direction] || offsets.up;

  return (
    <motion.div
      className={className}
      variants={{
        hidden: shouldReduceMotion
          ? { opacity: 1 }
          : {
              opacity: 0,
              x: offset.x,
              y: offset.y,
            },
        visible: {
          opacity: 1,
          x: 0,
          y: 0,
          transition: {
            duration: shouldReduceMotion ? 0 : 0.65,
            ease: [0.22, 1, 0.36, 1],
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function TextReveal({
  text,
  className = "",
  delay = 0,
  stagger = 0.045,
}) {
  const shouldReduceMotion = useReducedMotion();
  const words = text.split(" ");

  return (
    <motion.span
      className={className}
      aria-label={text}
      initial="hidden"
      whileInView="visible"
      viewport={defaultViewport}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: shouldReduceMotion ? 0 : stagger,
            delayChildren: shouldReduceMotion ? 0 : delay,
          },
        },
      }}
    >
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom"
          aria-hidden="true"
        >
          <motion.span
            className="inline-block"
            variants={{
              hidden: shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, y: "100%" },
              visible: {
                opacity: 1,
                y: 0,
                transition: {
                  duration: shouldReduceMotion ? 0 : 0.65,
                  ease: [0.22, 1, 0.36, 1],
                },
              },
            }}
          >
            {word}
          </motion.span>
          {index !== words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </motion.span>
  );
}

export function ImageReveal({
  src,
  alt = "",
  className = "",
  imageClassName = "",
  delay = 0,
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      initial={
        shouldReduceMotion
          ? false
          : { opacity: 0, clipPath: "inset(12% 0 12% 0)" }
      }
      whileInView={{
        opacity: 1,
        clipPath: "inset(0% 0 0% 0)",
      }}
      viewport={defaultViewport}
      transition={{
        duration: shouldReduceMotion ? 0 : 1,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover ${imageClassName}`}
        initial={shouldReduceMotion ? false : { scale: 1.15 }}
        whileInView={{ scale: 1 }}
        viewport={defaultViewport}
        transition={{
          duration: shouldReduceMotion ? 0 : 1.2,
          delay: shouldReduceMotion ? 0 : delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      />
    </motion.div>
  );
}
