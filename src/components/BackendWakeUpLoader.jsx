import React from "react";
import { motion } from "framer-motion";

const BackendWakeUpLoader = () => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-gray-100 px-4 py-12 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center">
          <motion.div className="absolute inset-0 rounded-full border-4 border-indigo-100" />

          <motion.div
            className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600"
            animate={{ rotate: 360 }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          <motion.div
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-3xl shadow-lg shadow-indigo-200"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            🎟️
          </motion.div>

          {[0, 1, 2].map((item) => (
            <motion.span
              key={item}
              className="absolute h-2 w-2 rounded-full bg-indigo-500"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.4, 1, 0.4],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: item * 0.3,
              }}
              style={{
                top: item === 0 ? "5%" : item === 1 ? "85%" : "45%",
                left: item === 0 ? "75%" : item === 1 ? "15%" : "95%",
              }}
            />
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-indigo-600"
        >
          Fiesta is getting ready
        </motion.p>

        <h2 className="mb-3 text-2xl font-extrabold text-gray-900 sm:text-3xl">
          Waking up our servers...
        </h2>

        <p className="mx-auto max-w-sm text-sm leading-6 text-gray-500 sm:text-base">
          Our backend is starting up after being idle. This usually takes a
          little while. Hang tight, your request is being processed!
        </p>

        <div className="mx-auto mt-8 flex max-w-xs items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-indigo-100">
            <motion.div
              className="h-full w-1/3 rounded-full bg-indigo-600"
              animate={{ x: ["-100%", "300%"] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>
        </div>

        <p className="mt-5 text-xs font-medium text-gray-400">
          Please don't refresh or close this page.
        </p>
      </motion.div>
    </div>
  );
};

export default BackendWakeUpLoader;
