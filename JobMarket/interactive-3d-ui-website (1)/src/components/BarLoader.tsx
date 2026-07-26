import { motion } from 'framer-motion';

const variants = {
  initial: {
    scaleY: 0.5,
    opacity: 0,
  },
  animate: {
    scaleY: 1,
    opacity: 1,
    transition: {
      repeat: Infinity,
      repeatType: "mirror" as const,
      duration: 1,
      ease: "circIn",
    },
  },
};

export default function BarLoader() {
  return (
    <motion.div
      transition={{
        staggerChildren: 0.25,
      }}
      initial="initial"
      animate="animate"
      className="flex gap-1"
    >
      <motion.div variants={variants} className="h-12 w-2 bg-purple-600 rounded-full" />
      <motion.div variants={variants} className="h-12 w-2 bg-purple-500 rounded-full" />
      <motion.div variants={variants} className="h-12 w-2 bg-indigo-500 rounded-full" />
      <motion.div variants={variants} className="h-12 w-2 bg-blue-500 rounded-full" />
      <motion.div variants={variants} className="h-12 w-2 bg-blue-400 rounded-full" />
    </motion.div>
  );
}
