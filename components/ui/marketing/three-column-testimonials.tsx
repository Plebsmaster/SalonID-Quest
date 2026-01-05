"use client"

import { useEffect, useRef, useState } from 'react';
import { Star } from 'lucide-react';

interface Testimonial { 
  quote: string; 
  name: string; 
  salon: string; 
}

function TestimonialColumn({ testimonials, speed, direction = 'up' }: { 
  testimonials: Testimonial[]; 
  speed: number; 
  direction?: 'up' | 'down'; 
}) {
  const columnRef = useRef<HTMLDivElement>(null);
  const scrollPosition = useRef(0);
  const animationId = useRef<number>();
  const isPaused = useRef(false);
  const contentHeightRef = useRef(0);
  const [isReady, setIsReady] = useState(false);

  const extendedTestimonials = [...testimonials, ...testimonials, ...testimonials, ...testimonials];

  useEffect(() => {
    const column = columnRef.current;
    if (!column) return;

    const initTimeout = setTimeout(() => {
      const children = Array.from(column.children);
      const computedStyle = getComputedStyle(column);
      const gap = parseFloat(computedStyle.rowGap) || parseFloat(computedStyle.gap) || 16;
      let height = 0;
      
      for (let i = 0; i < testimonials.length; i++) {
        const child = children[i] as HTMLElement;
        if (child) height += child.getBoundingClientRect().height + gap;
      }
      contentHeightRef.current = height;
      
      scrollPosition.current = direction === 'down' ? height * 2 : height;
      setIsReady(true);
      column.style.willChange = 'transform';

      let lastTimestamp = performance.now();

      const animate = (currentTimestamp: number) => {
        const deltaTime = (currentTimestamp - lastTimestamp) / 1000;
        lastTimestamp = currentTimestamp;

        if (!isPaused.current && contentHeightRef.current > 0) {
          if (direction === 'up') {
            scrollPosition.current += speed * deltaTime;
            if (scrollPosition.current >= contentHeightRef.current * 2) scrollPosition.current -= contentHeightRef.current;
          } else {
            scrollPosition.current -= speed * deltaTime;
            if (scrollPosition.current <= contentHeightRef.current) scrollPosition.current += contentHeightRef.current;
          }
          column.style.transform = `translate3d(0, -${scrollPosition.current}px, 0)`;
        }
        animationId.current = requestAnimationFrame(animate);
      };

      animationId.current = requestAnimationFrame(animate);
    }, 100);

    const handleMouseEnter = () => { isPaused.current = true; };
    const handleMouseLeave = () => { isPaused.current = false; };
    
    column.addEventListener('mouseenter', handleMouseEnter);
    column.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      clearTimeout(initTimeout);
      if (animationId.current) cancelAnimationFrame(animationId.current);
      column.removeEventListener('mouseenter', handleMouseEnter);
      column.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [speed, direction, testimonials.length]);

  return (
    <div className="overflow-hidden h-[500px] md:h-[600px]">
      <div ref={columnRef} className="flex flex-col gap-4" style={{ opacity: isReady ? 1 : 0 }}>
        {extendedTestimonials.map((testimonial, index) => (
          <div key={`${testimonial.name}-${index}`} className="bg-white p-5 md:p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex mb-3">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
            </div>
            <p className="text-sm md:text-base mb-4 text-gray-700">"{testimonial.quote}"</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-gray-800 to-gray-900 text-white flex items-center justify-center font-bold text-xs rounded-full">
                {testimonial.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <div className="font-semibold text-gray-900 text-sm">{testimonial.name}</div>
                <div className="text-xs text-gray-500">{testimonial.salon}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ThreeColumnTestimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const column1 = testimonials.filter((_, i) => i % 3 === 0);
  const column2 = testimonials.filter((_, i) => i % 3 === 1);
  const column3 = testimonials.filter((_, i) => i % 3 === 2);

  return (
    <div className="max-w-6xl mx-auto relative">
      <div className="md:hidden">
        <TestimonialColumn testimonials={testimonials} speed={20} direction="up" />
      </div>
      <div className="hidden md:grid md:grid-cols-3 gap-6">
        <TestimonialColumn testimonials={column1} speed={30} direction="up" />
        <TestimonialColumn testimonials={column2} speed={40} direction="down" />
        <TestimonialColumn testimonials={column3} speed={25} direction="up" />
      </div>
      {/* Fade gradients */}
      <div className="absolute inset-x-0 top-0 h-24 md:h-32 pointer-events-none z-10" style={{ background: 'linear-gradient(to bottom, white 0%, white 20%, transparent 100%)' }} />
      <div className="absolute inset-x-0 bottom-0 h-24 md:h-32 pointer-events-none z-10" style={{ background: 'linear-gradient(to top, white 0%, white 20%, transparent 100%)' }} />
    </div>
  );
}
