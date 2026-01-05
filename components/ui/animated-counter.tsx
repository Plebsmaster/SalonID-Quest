'use client';

import { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  value: string | number;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({ 
  value, 
  duration = 2000,
  className = ''
}: AnimatedCounterProps) {
  const [hasAnimated, setHasAnimated] = useState(false);
  const elementRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = typeof window !== 'undefined' 
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
    : false;

  useEffect(() => {
    if (!elementRef.current || hasAnimated) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    observer.observe(elementRef.current);

    return () => observer.disconnect();
  }, [hasAnimated]);

  const valueStr = String(value);
  
  const renderDigit = (char: string, index: number) => {
    const isDigit = /\d/.test(char);
    
    if (!isDigit) {
      return (
        <span key={index} className="sl-counter-char">
          {char}
        </span>
      );
    }
    
    const targetDigit = parseInt(char, 10);
    
    if (prefersReducedMotion) {
      return (
        <span key={index} className="sl-counter-char">
          {char}
        </span>
      );
    }
    
    return (
      <span 
        key={index} 
        className="sl-slot-container"
      >
        <span 
          className={`sl-slot-reel ${hasAnimated ? 'sl-animating' : ''}`}
          style={{ 
            '--target-digit': targetDigit,
            '--animation-delay': `${index * 0.1}s`
          } as React.CSSProperties}
        >
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((digit, i) => (
            <span key={i} className="sl-slot-digit">
              {digit}
            </span>
          ))}
        </span>
      </span>
    );
  };

  return (
    <span ref={elementRef} className={`sl-counter ${className}`}>
      {valueStr.split('').map((char, index) => renderDigit(char, index))}
    </span>
  );
}
