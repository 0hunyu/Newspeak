export const cardVariants = {
  idle: {
    scale: 1,
    opacity: 1,
    transition: {
      type: "spring" as const,
      stiffness: 260,
      damping: 20
    }
  },
  hover: {
    scale: 1.03,
    boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
    transition: {
      duration: 0.2
    }
  },
  tap: {
    scale: 0.98
  }
};

export const contentVariants = {
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      staggerChildren: 0.05
    }
  },
  hidden: {
    opacity: 0,
    y: 10
  }
};

export const itemVariants = {
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2 }
  },
  hidden: {
    opacity: 0,
    y: 5
  }
};

export const refreshButtonVariants = {
  idle: { rotate: 0 },
  hover: {
    rotate: 180,
    scale: 1.1,
    transition: { duration: 0.3 }
  },
  tap: { scale: 0.9 }
};

export const favoriteButtonVariants = {
  idle: { scale: 1 },
  hover: {
    scale: 1.2,
    transition: { duration: 0.2 }
  },
  tap: { scale: 0.9 }
};