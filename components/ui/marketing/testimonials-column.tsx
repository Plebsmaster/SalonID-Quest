import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Testimonial {
  quote: string;
  author: string;
  role: string;
  salonName: string;
  avatarSrc?: string;
}

export function TestimonialsColumn({
  className,
  testimonials,
  duration = 10,
}: {
  className?: string;
  testimonials: Testimonial[];
  duration?: number;
}) {
  const initials = (name: string) => 
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className={cn("relative h-full overflow-hidden", className)}>
      <motion.div
        animate={{
          translateY: "-50%",
        }}
        transition={{
          duration,
          repeat: Infinity,
          ease: "linear",
          repeatType: "loop",
        }}
        className="flex flex-col gap-6 pb-6"
      >
        {[...Array(2)].fill(0).map((_, index) => (
          <div key={index} className="flex flex-col gap-6">
            {testimonials.map((testimonial, i) => (
              <div
                className="p-8 border border-border bg-card shadow-lg max-w-xs w-full hover-elevate transition-all duration-300"
                key={i}
                data-testid={`testimonial-column-${i}`}
              >
                <p className="text-sm text-foreground leading-relaxed mb-6">
                  &quot;{testimonial.quote}&quot;
                </p>
                <div className="flex items-center gap-3">
                  {testimonial.avatarSrc ? (
                    <img
                      width={40}
                      height={40}
                      src={testimonial.avatarSrc}
                      alt={testimonial.author}
                      className="h-10 w-10 object-cover rounded-full"
                    />
                  ) : (
                    <div className="h-10 w-10 bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold rounded-full">
                      {initials(testimonial.author)}
                    </div>
                  )}
                  <div className="flex flex-col">
                    <div className="font-bold text-sm text-foreground leading-tight">
                      {testimonial.author}
                    </div>
                    <div className="text-xs text-muted-foreground leading-tight">
                      {testimonial.role} • {testimonial.salonName}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
