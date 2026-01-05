'use client';

import { useRef, ReactNode, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';

interface ScrollFadeUpProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  once?: boolean;
  amount?: number;
  y?: number;
  skipInitialAnimation?: boolean;
}

export function ScrollFadeUp({
  children,
  className = '',
  delay = 0,
  duration = 0.4,
  once = true,
  amount = 0.1,
  y = 20,
  skipInitialAnimation = false,
}: ScrollFadeUpProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount });
  const [hasHydrated, setHasHydrated] = useState(false);
  const [wasInitiallyVisible, setWasInitiallyVisible] = useState(false);

  useEffect(() => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
      setWasInitiallyVisible(isVisible);
    }
    setHasHydrated(true);
  }, []);

  const shouldSkipAnimation = skipInitialAnimation || (wasInitiallyVisible && hasHydrated);

  if (shouldSkipAnimation && isInView) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{
        duration,
        delay: wasInitiallyVisible ? 0 : delay,
        ease: [0.25, 0.1, 0.25, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  once?: boolean;
  amount?: number;
}

export function StaggerContainer({
  children,
  className = '',
  staggerDelay = 0.08,
  once = true,
  amount = 0.1,
}: StaggerContainerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount });
  const [hasHydrated, setHasHydrated] = useState(false);
  const [wasInitiallyVisible, setWasInitiallyVisible] = useState(false);

  useEffect(() => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
      setWasInitiallyVisible(isVisible);
    }
    setHasHydrated(true);
  }, []);

  if (wasInitiallyVisible && hasHydrated && isInView) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  y?: number;
  duration?: number;
}

export function StaggerItem({
  children,
  className = '',
  y = 15,
  duration = 0.35,
}: StaggerItemProps) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration,
            ease: [0.25, 0.1, 0.25, 1],
          },
        },
      }}
      style={{ willChange: 'opacity, transform' }}
    >
      {children}
    </motion.div>
  );
}
