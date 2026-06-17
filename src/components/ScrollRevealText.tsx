import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
import { useRef } from 'react';

interface ScrollRevealTextProps {
  text: string;
  className?: string;
}

export const ScrollRevealText = ({ text, className = "" }: ScrollRevealTextProps) => {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.2'],
  });

  const words = text.split(" ");
  const totalChars = text.length;
  
  let charCounter = 0;

  return (
    <p ref={containerRef} className={`${className} flex flex-wrap justify-center text-center leading-relaxed select-none`}>
      {words.map((word, wordIndex) => {
        const letters = word.split("");
        return (
          <span key={wordIndex} className="inline-block whitespace-nowrap">
            {letters.map((char) => {
              const globalIndex = charCounter++;
              return (
                <AnimatedLetter
                  key={globalIndex}
                  character={char}
                  index={globalIndex}
                  totalChars={totalChars}
                  scrollYProgress={scrollYProgress}
                />
              );
            })}
            {wordIndex < words.length - 1 && (
              <AnimatedLetter
                key={`space-${wordIndex}`}
                character=" "
                index={charCounter++}
                totalChars={totalChars}
                scrollYProgress={scrollYProgress}
              />
            )}
          </span>
        );
      })}
    </p>
  );
};

interface AnimatedLetterProps {
  character: string;
  index: number;
  totalChars: number;
  scrollYProgress: MotionValue<number>;
}

const AnimatedLetter = ({ character, index, totalChars, scrollYProgress }: AnimatedLetterProps) => {
  const charProgress = index / totalChars;
  const start = Math.max(0, charProgress - 0.1);
  const end = Math.min(1, charProgress + 0.05);

  const opacity = useTransform(scrollYProgress, [start, end], [0.2, 1]);

  return (
    <motion.span style={{ opacity }} className="inline-block">
      {character === " " ? "\u00A0" : character}
    </motion.span>
  );
};

export default ScrollRevealText;
