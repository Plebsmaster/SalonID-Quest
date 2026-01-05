"use client"

import { useRef, ReactNode } from 'react';
import { motion, useInView } from 'framer-motion';

interface ScrollFadeUpProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  once?: boolean;
  amount?: number;
  y?: number;
}

export function ScrollFadeUp({
  children, className = '', delay = 0, duration = 0.5, once = true, amount = 0.2, y = 30,
}: ScrollFadeUpProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration, delay, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children, className = '', staggerDelay = 0.1, once = true, amount = 0.2,
}: { children: ReactNode; className?: string; staggerDelay?: number; once?: boolean; amount?: number; }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount });

  return (
    <motion.div
      ref={ref} className={className}
      initial="hidden" animate={isInView ? 'visible' : 'hidden'}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: staggerDelay } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children, className = '', y = 30, duration = 0.5,
}: { children: ReactNode; className?: string; y?: number; duration?: number; }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        visible: { opacity: 1, y: 0, transition: { duration, ease: [0.25, 0.1, 0.25, 1] } },
      }}
      style={{ willChange: 'opacity, transform' }}
    >
      {children}
    </motion.div>
  );
}
