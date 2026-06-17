import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

interface Segment {
  text: string;
  className?: string;
}

interface WordsPullUpMultiStyleProps {
  segments: Segment[];
  className?: string;
}

export const WordsPullUpMultiStyle = ({ segments, className = "" }: WordsPullUpMultiStyleProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const allWords = segments.flatMap((segment) => {
    const words = segment.text.split(" ").filter(word => word !== "");
    return words.map((word) => ({
      text: word,
      className: segment.className || "",
    }));
  });

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const wordVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  return (
    <motion.div
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      className={`inline-flex flex-wrap justify-center ${className}`}
    >
      {allWords.map((wordObj, index) => {
        return (
          <span key={index} className="inline-block overflow-hidden mr-[0.25em]">
            <motion.span
              variants={wordVariants}
              className={`inline-block ${wordObj.className}`}
            >
              {wordObj.text}
            </motion.span>
          </span>
        );
      })}
    </motion.div>
  );
};

export default WordsPullUpMultiStyle;
