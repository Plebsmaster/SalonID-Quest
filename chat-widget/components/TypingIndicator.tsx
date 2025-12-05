"use client"

import { motion } from 'framer-motion'

export function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="flex items-center gap-3 px-4 py-3 bg-white rounded-2xl rounded-bl-md w-fit shadow-sm border border-gray-100"
    >
      <div className="flex items-center gap-1">
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            animate={{ 
              y: [0, -6, 0],
              opacity: [0.4, 1, 0.4]
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: index * 0.15,
              ease: "easeInOut"
            }}
            className="w-2 h-2 rounded-full bg-gray-400"
          />
        ))}
      </div>
      <span className="text-xs text-gray-400">aan het typen...</span>
    </motion.div>
  )
}
