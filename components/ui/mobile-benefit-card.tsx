'use client';

import { useRef, useState } from 'react';
import { LucideIcon } from 'lucide-react';
import { motion, useInView } from 'framer-motion';
import { AnimatedCounter } from './animated-counter';

interface MobileBenefitCardProps {
  icon: LucideIcon;
  counterValue: string;
  counterLabel: string;
  title: string;
  description: string;
  index: number;
}

export function MobileBenefitCard({ 
  icon: Icon, 
  counterValue, 
  counterLabel, 
  title, 
  description,
  index 
}: MobileBenefitCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [isTouched, setIsTouched] = useState(false);
  const [touchPos, setTouchPos] = useState({ x: 50, y: 50 });
  
  const handleTouchStart = (e: React.TouchEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const touch = e.touches[0];
    const x = ((touch.clientX - rect.left) / rect.width) * 100;
    const y = ((touch.clientY - rect.top) / rect.height) * 100;
    setTouchPos({ x, y });
    setIsTouched(true);
  };
  
  const handleTouchEnd = () => {
    setIsTouched(false);
  };
  
  return (
    <motion.div 
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ 
        duration: 0.5, 
        ease: [0.25, 0.1, 0.25, 1],
        delay: index * 0.1
      }}
      className="relative overflow-hidden h-full rounded-lg"
      style={{ 
        willChange: 'transform, opacity',
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.7))',
        backdropFilter: 'blur(20px) saturate(160%)',
        WebkitBackdropFilter: 'blur(20px) saturate(160%)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        padding: '1.25rem',
        boxShadow: isTouched 
          ? '0 10px 30px rgba(0, 0, 0, 0.12), 0 0 60px rgba(212, 165, 116, 0.2)'
          : '0 4px 12px rgba(0, 0, 0, 0.08), 0 0 40px rgba(212, 165, 116, 0.1)',
        transition: 'box-shadow 0.3s ease'
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <div 
        className="absolute inset-0 pointer-events-none transition-opacity duration-500"
        style={{
          background: `radial-gradient(600px circle at ${touchPos.x}% ${touchPos.y}%, rgba(212, 165, 116, 0.12), transparent 40%)`,
          opacity: isTouched ? 1 : 0
        }}
      />
      
      <div 
        className="absolute inset-0 pointer-events-none transition-opacity duration-500"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(193, 120, 84, 0.25), transparent)',
          backgroundSize: '200% 100%',
          opacity: isTouched ? 1 : 0,
          animation: isTouched ? 'borderShine 3s linear infinite' : 'none'
        }}
      />
      
      <div className="flex items-start gap-4 relative z-10">
        <div className="flex-1 min-w-0">
          <div className="mb-0.5">
            <span 
              className="text-3xl font-bold"
              style={{ color: '#d4a574' }}
            >
              <AnimatedCounter value={counterValue} className="sl-counter" />
            </span>
          </div>
          
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-4">
            {counterLabel}
          </p>
          
          <h3 className="text-lg font-bold text-gray-900 mb-1">{title}</h3>
          
          <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
        </div>
        
        <div 
          className="w-12 h-12 flex items-center justify-center shrink-0"
          style={{ background: '#7d55e1' }}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );
}
