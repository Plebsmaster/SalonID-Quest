"use client"

import { motion } from 'framer-motion'

const dotVariants = {
  initial: { y: 0 },
  animate: { y: -6 }
}

const dotTransition = {
  duration: 0.4,
  repeat: Infinity,
  repeatType: "reverse" as const,
  ease: "easeInOut"
}

export function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="flex items-center gap-1 px-4 py-3 bg-white/10 backdrop-blur-sm rounded-2xl rounded-bl-md w-fit border border-white/10"
    >
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          variants={dotVariants}
          initial="initial"
          animate="animate"
          transition={{
            ...dotTransition,
            delay: index * 0.15
          }}
          className="w-2 h-2 rounded-full bg-gray-400"
        />
      ))}
    </motion.div>
  )
}
