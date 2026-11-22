import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const NotFound = () => {
  return (
    <div className="flex flex-1 items-center justify-center bg-gray-100 px-4 py-12 text-gray-800">
      <motion.div
        className="w-full max-w-xl text-center"
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <motion.div
          className="mb-5 text-7xl sm:text-8xl"
          animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          🎟️
        </motion.div>

        <p className="mb-2 text-sm font-bold uppercase tracking-[0.3em] text-indigo-600">
          Looks like you're lost
        </p>

        <h1 className="mb-2 text-8xl font-extrabold tracking-tight text-gray-900 sm:text-9xl">
          404
        </h1>

        <h2 className="mb-4 text-2xl font-bold text-gray-900 sm:text-3xl">
          This event doesn't exist!
        </h2>

        <p className="mx-auto mb-8 max-w-md text-base leading-relaxed text-gray-600">
          Looks like you've taken a wrong turn. The page you're looking for
          might have been moved, removed, or never existed.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
          >
            Back to Home
          </Link>

          <Link
            to="/events"
            className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-700 transition hover:border-indigo-500 hover:text-indigo-600"
          >
            Explore Events
          </Link>
        </div>

        <p className="mt-10 text-sm text-gray-500">
          Your next great experience is just a click away.
        </p>
      </motion.div>
    </div>
  );
};

export default NotFound;
