// lib/typography.ts

export const typography = {
  // =================================================================
  // NEW VARIANTS FOR THE WELCOME STEP
  // =================================================================
  heroTitle: {
    className: "text-7xl font-bold leading-tight tracking-tighter text-foreground",
    mobile: "text-5xl font-bold",
  },
  displayTitle: {
    className: "text-4xl font-bold tracking-tight text-foreground",
    mobile: "text-3xl font-bold",
  },
  leadParagraph: {
    className: "text-xl text-foreground/80 leading-relaxed",
    mobile: "text-lg",
  },
  testimonialQuote: {
    className: "text-2xl text-slate-700 leading-relaxed text-balance",
    mobile: "text-xl",
  },
  statNumber: {
    className: "text-5xl font-bold text-[#AB8FE9] mb-3",
    mobile: "text-4xl font-bold",
  },

  // =================================================================
  // YOUR EXISTING VARIANTS (UNCHANGED)
  // =================================================================
  title: {
    className: "text-3xl font-bold leading-tight tracking-tight text-foreground mb-10",
    mobile: "text-2xl mb-8 font-bold text-foreground",
  },
  subtitle: {
    className: "text-lg text-foreground/80 leading-relaxed mb-8",
    mobile: "text-base mb-6 text-foreground/80",
  },
  cardTitle: {
    className: "text-lg font-semibold leading-normal text-foreground mb-2",
    mobile: "text-base mb-1 font-semibold text-foreground",
  },
  cardDescription: {
    className: "text-sm text-foreground/70 leading-relaxed mb-3",
    mobile: "text-xs mb-2 text-foreground/70",
  },
  button: {
    className: "text-base font-medium leading-none text-foreground",
    mobile: "text-sm font-medium text-foreground",
  },
  label: {
    className: "text-sm font-medium leading-normal text-foreground mb-2",
  },
  input: {
    className: "text-base leading-normal text-foreground",
    mobile: "text-sm",
  },
  paragraph: {
    className: "text-base text-foreground/80 leading-relaxed mb-4",
    mobile: "text-sm mb-3",
  },
  section: {
    className: "mb-8",
    mobile: "mb-6",
  },
} as const;

// YOUR HELPER FUNCTION (UNCHANGED)
export function getTypographyClasses(
  variant: keyof typeof typography,
  options: {
    includeResponsive?: boolean;
    alignment?: "left" | "center" | "right";
    color?: string;
    removeSpacing?: boolean;
  } = {},
) {
  // ... (Your function code remains exactly the same)
  const { includeResponsive = true, alignment = "left", color, removeSpacing = false } = options
  const config = typography[variant]
  let baseClasses: string = config.className
  if (removeSpacing) {
    baseClasses = baseClasses.replace(/mb-\d+/g, "").trim()
  }
  const alignmentClass = `text-${alignment}`
  baseClasses = `${baseClasses} ${alignmentClass}`
  if (color) {
    baseClasses = baseClasses.replace(/text-foreground\/?\d*/g, "").replace(/text-muted-foreground/g, "")
    baseClasses = `${baseClasses} ${color}`.trim()
  }
  if (!includeResponsive || !('mobile' in config)) {
    return baseClasses
  }
  const mobileClasses = `${config.mobile} ${alignmentClass}`
  const desktopClasses = baseClasses
    .split(" ")
    .map((cls) => `md:${cls}`)
    .join(" ")
  return `${mobileClasses} ${desktopClasses}`
}