import type { Variants } from "framer-motion";

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
};

export function stagger(delay = 0.1, staggerChildren = 0.1): Variants {
  return {
    hidden: {},
    show: {
      transition: {
        delayChildren: delay,
        staggerChildren,
      },
    },
  };
}

export const inViewOnce = { once: true, amount: 0.2 } as const;
