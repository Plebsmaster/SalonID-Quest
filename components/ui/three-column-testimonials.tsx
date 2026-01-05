'use client';

import { useEffect, useRef, useState } from 'react';
import { Star } from 'lucide-react';

interface Testimonial {
  quote: string;
  name: string;
  salon: string;
}

interface ThreeColumnTestimonialsProps {
  testimonials: Testimonial[];
}

function TestimonialColumn({ 
  testimonials, 
  speed, 
  direction = 'up' 
}: { 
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
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsReady(true);
      return;
    }

    const column = columnRef.current;
    if (!column) return;

    const initTimeout = setTimeout(() => {
      const calculateHeight = () => {
        const children = Array.from(column.children);
        const singleSetCount = testimonials.length;
        const gap = 16;
        
        let height = 0;
        for (let i = 0; i < singleSetCount; i++) {
          const child = children[i] as HTMLElement;
          if (child) {
            const childHeight = child.getBoundingClientRect().height;
            if (childHeight > 0) {
              height += childHeight + gap;
            }
          }
        }
        contentHeightRef.current = height;
        return height;
      };

      let contentHeight = calculateHeight();
      
      if (direction === 'down') {
        scrollPosition.current = contentHeight * 2;
      } else {
        scrollPosition.current = contentHeight;
      }

      setIsReady(true);
      column.style.willChange = 'transform';

      let lastTimestamp = performance.now();

      const animate = (currentTimestamp: number) => {
        const deltaTime = (currentTimestamp - lastTimestamp) / 1000;
        lastTimestamp = currentTimestamp;

        if (!isPaused.current && contentHeight > 0) {
          if (direction === 'up') {
            scrollPosition.current += speed * deltaTime;
            if (scrollPosition.current >= contentHeight * 2) {
              scrollPosition.current -= contentHeight;
            }
          } else {
            scrollPosition.current -= speed * deltaTime;
            if (scrollPosition.current <= contentHeight) {
              scrollPosition.current += contentHeight;
            }
          }

          column.style.transform = `translate3d(0, -${scrollPosition.current}px, 0)`;
        }

        animationId.current = requestAnimationFrame(animate);
      };

      animationId.current = requestAnimationFrame(animate);
    }, 100);

    let resizeTimeout: NodeJS.Timeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const children = Array.from(column.children);
        const singleSetCount = testimonials.length;
        const gap = 16;
        
        let height = 0;
        for (let i = 0; i < singleSetCount; i++) {
          const child = children[i] as HTMLElement;
          if (child) {
            const childHeight = child.getBoundingClientRect().height;
            if (childHeight > 0) {
              height += childHeight + gap;
            }
          }
        }
        contentHeightRef.current = height;
      }, 150);
    };

    window.addEventListener('resize', handleResize);

    const handleMouseEnter = () => { isPaused.current = true; };
    const handleMouseLeave = () => { isPaused.current = false; };
    const handleTouchStart = () => { isPaused.current = true; };
    const handleTouchEnd = () => { isPaused.current = false; };

    column.addEventListener('mouseenter', handleMouseEnter);
    column.addEventListener('mouseleave', handleMouseLeave);
    column.addEventListener('touchstart', handleTouchStart, { passive: true });
    column.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      clearTimeout(initTimeout);
      if (animationId.current) cancelAnimationFrame(animationId.current);
      if (resizeTimeout) clearTimeout(resizeTimeout);
      window.removeEventListener('resize', handleResize);
      column.removeEventListener('mouseenter', handleMouseEnter);
      column.removeEventListener('mouseleave', handleMouseLeave);
      column.removeEventListener('touchstart', handleTouchStart);
      column.removeEventListener('touchend', handleTouchEnd);
    };
  }, [speed, direction, testimonials.length]);

  return (
    <div className="overflow-hidden h-[500px] md:h-[600px]">
      <div 
        ref={columnRef} 
        className="flex flex-col gap-4"
        style={{ opacity: isReady ? 1 : 0, transition: 'opacity 0.3s ease' }}
      >
        {extendedTestimonials.map((testimonial, index) => (
          <div 
            key={`${testimonial.name}-${index}`} 
            className="bg-white p-5 md:p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 mx-1 md:mx-0 rounded-lg"
          >
            <div className="flex mb-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 md:w-4 h-3.5 md:h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            
            <p className="text-sm md:text-base mb-4 text-gray-700 leading-relaxed">
              "{testimonial.quote}"
            </p>
            
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 md:w-10 md:h-10 bg-gradient-to-br from-gray-800 to-gray-900 text-white flex items-center justify-center font-bold text-xs rounded-full shadow-sm">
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

export function ThreeColumnTestimonials({ testimonials }: ThreeColumnTestimonialsProps) {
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
      
      <div 
        className="absolute inset-x-0 top-0 h-24 md:h-32 pointer-events-none z-10"
        style={{ background: 'linear-gradient(to bottom, white 0%, white 20%, transparent 100%)' }}
      />
      <div 
        className="absolute inset-x-0 bottom-0 h-24 md:h-32 pointer-events-none z-10"
        style={{ background: 'linear-gradient(to top, white 0%, white 20%, transparent 100%)' }}
      />
    </div>
  );
}
