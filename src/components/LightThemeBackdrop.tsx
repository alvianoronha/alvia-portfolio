import React, { useMemo } from "react";
import { Cloud, Bird } from "lucide-react";
import { motion } from "motion/react";

export function LightThemeBackdrop() {
  const elements = useMemo(() => {
    const clouds = Array.from({ length: 4 }).map((_, i) => ({
      id: `cloud-${i}`,
      top: `${10 + i * 20}%`,
      duration: 30 + i * 10,
      size: 40 + i * 20,
    }));
    const birds = Array.from({ length: 3 }).map((_, i) => ({
      id: `bird-${i}`,
      top: `${20 + i * 15}%`,
      duration: 15 + i * 5,
      delay: i * 2,
    }));
    return { clouds, birds };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none opacity-100 dark:opacity-0 transition-opacity duration-500 overflow-hidden">
      {elements.clouds.map((cloud) => (
        <motion.div
          key={cloud.id}
          initial={{ x: "-100%" }}
          animate={{ x: "100vw" }}
          transition={{ duration: cloud.duration, repeat: Infinity, ease: "linear" }}
          className="absolute text-[#E9A6BA]/20"
          style={{ top: cloud.top }}
        >
          <Cloud size={cloud.size} fill="currentColor" />
        </motion.div>
      ))}

      {elements.birds.map((bird) => (
        <motion.div
          key={bird.id}
          initial={{ x: "-10%", y: "0%" }}
          animate={{ x: "110vw", y: ["0%", "-20%", "0%"] }}
          transition={{
            duration: bird.duration,
            repeat: Infinity,
            ease: "linear",
            delay: bird.delay,
          }}
          className="absolute text-[#967985]/20"
          style={{ top: bird.top }}
        >
          <Bird size={20} />
        </motion.div>
      ))}
    </div>
  );
}
