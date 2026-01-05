'use client';

import { useRef, useEffect, useState } from 'react';
import { LucideIcon } from 'lucide-react';
import { AnimatedCounter } from './animated-counter';
import { motion } from 'framer-motion';

interface PremiumBenefitCardProps {
  icon: LucideIcon;
  counterValue: string | number;
  counterLabel: string;
  title: string;
  description?: string;
  delay?: number;
}

const smoothTransition = {
  duration: 0.4,
  ease: [0.18, 0.89, 0.32, 1.28] as const
};

const springTransition = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
  mass: 1
};

const CARD_PADDING = 32;
const CARD_HEIGHT = 320;

export function PremiumBenefitCard({ 
  icon: Icon, 
  counterValue, 
  counterLabel, 
  title, 
  description,
  delay = 0 
}: PremiumBenefitCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);
  const rafRef = useRef<number>();

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = undefined;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setSpotlightPos({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
      });
    };

    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => {
      setIsHovered(false);
      setSpotlightPos({ x: 50, y: 50 });
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = undefined;
      }
    };

    card.addEventListener('mouseenter', handleMouseEnter);
    card.addEventListener('mousemove', handleMouseMove);
    card.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      card.removeEventListener('mouseenter', handleMouseEnter);
      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mouseleave', handleMouseLeave);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <motion.div 
      ref={cardRef}
      className="sl-benefit-card sl-fade-in-up"
      style={{ 
        animationDelay: `${delay}s`,
        minHeight: `${CARD_HEIGHT}px`,
        willChange: 'transform',
        position: 'relative'
      }}
      whileHover={{ 
        y: -6,
        boxShadow: '0 25px 50px rgba(0, 0, 0, 0.15), 0 0 80px rgba(212, 165, 116, 0.2)'
      }}
      transition={springTransition}
    >
      <div 
        className="sl-benefit-card-spotlight"
        style={{
          background: `radial-gradient(600px circle at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(212, 165, 116, 0.18), transparent 40%)`,
          opacity: isHovered ? 1 : 0
        }}
      />
      
      <div 
        className="sl-benefit-card-border"
        style={{ opacity: isHovered ? 1 : 0 }}
      />
      
      <motion.div
        style={{
          position: 'absolute',
          top: CARD_PADDING,
          zIndex: 10
        }}
        initial={false}
        animate={{
          right: isHovered ? CARD_PADDING : 'auto',
          left: isHovered ? 'auto' : CARD_PADDING,
          scale: isHovered ? 0.75 : 1,
        }}
        transition={{ ...smoothTransition, duration: 0.35 }}
      >
        <div 
          className="flex items-center justify-center"
          style={{ width: '56px', height: '56px', background: '#7d55e1' }}
        >
          <Icon className="w-7 h-7 text-white" />
        </div>
      </motion.div>

      <motion.div
        style={{
          position: 'absolute',
          left: CARD_PADDING,
          zIndex: 10,
          transformOrigin: 'top left'
        }}
        initial={false}
        animate={{
          top: isHovered ? CARD_PADDING : CARD_PADDING + 80,
          scale: isHovered ? 0.8 : 1,
        }}
        transition={{ ...smoothTransition, duration: 0.3, delay: isHovered ? 0.02 : 0 }}
      >
        <div 
          className="font-bold leading-none"
          style={{ fontSize: '3rem', color: '#d4a574' }}
        >
          <AnimatedCounter value={counterValue} className="sl-counter" />
        </div>
        <p 
          className="font-semibold uppercase tracking-wider text-gray-500 mt-3"
          style={{ fontSize: '0.875rem' }}
        >
          {counterLabel}
        </p>
      </motion.div>

      <motion.div
        style={{
          position: 'absolute',
          left: CARD_PADDING,
          zIndex: 10
        }}
        initial={false}
        animate={{
          top: isHovered ? CARD_PADDING + 90 : CARD_PADDING + 180,
        }}
        transition={{ ...smoothTransition, duration: 0.35, delay: isHovered ? 0.04 : 0 }}
      >
        <h3 className="font-bold text-gray-900" style={{ fontSize: '1.75rem' }}>
          {title}
        </h3>
      </motion.div>

      {description && (
        <motion.div
          style={{
            position: 'absolute',
            left: CARD_PADDING,
            right: CARD_PADDING,
            bottom: CARD_PADDING,
            zIndex: 10
          }}
          initial={false}
          animate={{
            opacity: isHovered ? 1 : 0,
            y: isHovered ? 0 : 15,
          }}
          transition={{
            duration: 0.4,
            ease: [0.25, 0.46, 0.45, 0.94],
            delay: isHovered ? 0.12 : 0
          }}
        >
          <div 
            className="w-full mb-3"
            style={{ 
              height: '1px',
              background: 'linear-gradient(90deg, #d4a574 0%, rgba(212, 165, 116, 0.5) 50%, rgba(212, 165, 116, 0.1) 100%)',
            }}
          />
          <p className="text-gray-600 text-sm leading-relaxed">
            {description}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
