import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

interface ImageGalleryProps {
  images: {
    src: string;
    alt: string;
  }[];
  overlayText?: string;
}

export function ImageGallery({ images, overlayText }: ImageGalleryProps) {
  const container = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  });

  const scale4 = useTransform(scrollYProgress, [0, 1], [1, 4]);
  const scale5 = useTransform(scrollYProgress, [0, 1], [1, 5]);
  const scale6 = useTransform(scrollYProgress, [0, 1], [1, 6]);
  const opacityImage = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const opacityText = useTransform(scrollYProgress, [0.6, 0.8], [0, 1]);

  const imageStyles = [
    "w-[25vw] h-[25vh]",
    "w-[30vw] h-[30vh] -top-[20vh] left-[5vw]",
    "w-[20vw] h-[45vh] -top-[10vh] -left-[20vw]",
    "w-[25vw] h-[25vh] left-[25vw]",
    "w-[20vw] h-[25vh] top-[25vh] left-[5vw]",
    "w-[25vw] h-[20vh] top-[20vh] -left-[18vw]",
  ];

  const scales = [scale4, scale5, scale6, scale5, scale6, scale4];

  const displayImages = images.slice(0, 6);

  return (
    <div ref={container} className="relative h-[200vh]">
      <div className="sticky top-0 h-[100vh] overflow-hidden bg-background">
        {displayImages.map((image, index) => (
          <motion.div
            key={index}
            style={{ scale: scales[index], opacity: opacityImage }}
            className="absolute flex items-center justify-center w-full h-full top-0"
          >
            <div className={`relative ${imageStyles[index]}`}>
              <img
                src={image.src}
                alt={image.alt}
                className="object-cover w-full h-full rounded-md"
                loading="lazy"
              />
            </div>
          </motion.div>
        ))}

        {overlayText && (
          <motion.div
            style={{
              opacity: opacityText,
              scale: useTransform(scrollYProgress, [0.6, 0.8], [0.8, 1]),
            }}
            className="w-full h-full flex items-center justify-center max-w-4xl mx-auto p-8 relative"
          >
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-serif font-semibold text-center text-foreground leading-tight">
              {overlayText}
            </h2>
          </motion.div>
        )}
      </div>
    </div>
  );
}
