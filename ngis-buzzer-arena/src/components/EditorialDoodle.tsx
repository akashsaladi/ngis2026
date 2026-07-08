"use client";

import { motion } from "framer-motion";
import React from "react";

// Floating icon wrapper with custom Framer Motion dynamics
export const FloatingWrapper = ({
  children,
  delay = 0,
  duration = 5,
  yRange = [-10, 10],
  rotateRange = [-5, 5],
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  yRange?: [number, number];
  rotateRange?: [number, number];
  className?: string;
}) => {
  return (
    <motion.div
      className={className}
      initial={{ y: 0, rotate: 0 }}
      animate={{
        y: [yRange[0], yRange[1], yRange[0]],
        rotate: [rotateRange[0], rotateRange[1], rotateRange[0]],
      }}
      transition={{
        duration: duration,
        repeat: Infinity,
        repeatType: "reverse",
        ease: "easeInOut",
        delay: delay,
      }}
    >
      {children}
    </motion.div>
  );
};

// SVG Icon: AI Nodes
export const IconAI = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="60" height="60" rx="12" fill="#FBBC05" stroke="#1A1A1A" strokeWidth="3" />
    <circle cx="20" cy="20" r="6" fill="#4285F4" stroke="#1A1A1A" strokeWidth="3" />
    <circle cx="44" cy="20" r="6" fill="#34A853" stroke="#1A1A1A" strokeWidth="3" />
    <circle cx="32" cy="44" r="7" fill="#EA4335" stroke="#1A1A1A" strokeWidth="3" />
    <path d="M20 20L32 44" stroke="#1A1A1A" strokeWidth="3" strokeDasharray="4 4" />
    <path d="M44 20L32 44" stroke="#1A1A1A" strokeWidth="3" strokeDasharray="4 4" />
    <path d="M20 20H44" stroke="#1A1A1A" strokeWidth="3" />
  </svg>
);

// SVG Icon: Quantum
export const IconQuantum = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="28" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="3" />
    <ellipse cx="32" cy="32" rx="26" ry="8" stroke="#4285F4" strokeWidth="3" transform="rotate(30 32 32)" fill="none" />
    <ellipse cx="32" cy="32" rx="26" ry="8" stroke="#EA4335" strokeWidth="3" transform="rotate(-30 32 32)" fill="none" />
    <circle cx="32" cy="32" r="8" fill="#FBBC05" stroke="#1A1A1A" strokeWidth="3" />
  </svg>
);

// SVG Icon: Drone
export const IconDrone = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="60" height="60" rx="30" fill="#34A853" stroke="#1A1A1A" strokeWidth="3" />
    <path d="M12 32H52" stroke="#1A1A1A" strokeWidth="3.5" />
    <path d="M32 12V52" stroke="#1A1A1A" strokeWidth="3.5" />
    {/* Rotors */}
    <rect x="8" y="28" width="8" height="8" rx="2" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="2.5" />
    <rect x="48" y="28" width="8" height="8" rx="2" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="2.5" />
    <rect x="28" y="8" width="8" height="8" rx="2" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="2.5" />
    <rect x="28" y="48" width="8" height="8" rx="2" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="5" fill="#FBBC05" stroke="#1A1A1A" strokeWidth="2.5" />
  </svg>
);

// SVG Icon: Robot
export const IconRobot = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="14" width="56" height="42" rx="12" fill="#4285F4" stroke="#1A1A1A" strokeWidth="3" />
    <rect x="18" y="2" width="28" height="12" fill="#FBBC05" stroke="#1A1A1A" strokeWidth="3" />
    <circle cx="20" cy="32" r="6" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="3" />
    <circle cx="20" cy="32" r="2.5" fill="#1A1A1A" />
    <circle cx="44" cy="32" r="6" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="3" />
    <circle cx="44" cy="32" r="2.5" fill="#1A1A1A" />
    <path d="M22 45C22 45 26 49 32 49C38 49 42 45 42 45" stroke="#1A1A1A" strokeWidth="3" strokeLinecap="round" />
    <rect x="10" y="26" width="3" height="12" rx="1.5" fill="#EA4335" stroke="#1A1A1A" strokeWidth="2" />
    <rect x="51" y="26" width="3" height="12" rx="1.5" fill="#EA4335" stroke="#1A1A1A" strokeWidth="2" />
  </svg>
);

// SVG Icon: Vision / Camera
export const IconVision = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 10C16 10 4 32 4 32C4 32 16 54 32 54C48 54 60 32 60 32C60 32 48 10 32 10Z" fill="#EA4335" stroke="#1A1A1A" strokeWidth="3.5" />
    <circle cx="32" cy="32" r="14" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="3.5" />
    <circle cx="32" cy="32" r="6" fill="#4285F4" stroke="#1A1A1A" strokeWidth="3.5" />
  </svg>
);

// SVG Icon: Code Brackets
export const IconCode = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="60" height="60" rx="16" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="3.5" />
    <path d="M20 22L10 32L20 42" stroke="#34A853" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M44 22L54 32L44 42" stroke="#34A853" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M36 16L28 48" stroke="#1A1A1A" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

// SVG Icon: Light Bulb
export const IconLightBulb = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="60" height="60" rx="30" fill="#FBBC05" stroke="#1A1A1A" strokeWidth="3" />
    <path d="M32 14C24 14 18 20 18 28C18 33 21 37 25 40V46H39V40C43 37 46 33 46 28C46 20 40 14 32 14Z" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="3.5" />
    <path d="M26 49H38" stroke="#1A1A1A" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M28 53H36" stroke="#1A1A1A" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M32 20V26" stroke="#EA4335" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

// Large editorial landing illustration: Students + Laptops + Shapes
export const LandingIllustration = () => {
  return (
    <div className="relative w-full max-w-[480px] aspect-square flex items-center justify-center p-4">
      {/* Background Grid Accent */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1.5px,transparent_1.5px)] [background-size:16px_16px] opacity-75 rounded-full" />
      
      {/* Central Illustration SVG */}
      <svg width="100%" height="100%" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg" className="z-10 drop-shadow-[0_12px_24px_rgba(0,0,0,0.06)]">
        {/* Floating Geometric Background Shapes */}
        <motion.rect
          x="40" y="80" width="60" height="60" rx="16" fill="#EA4335" stroke="#1A1A1A" strokeWidth="3"
          animate={{ rotate: 360, y: [0, -10, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        />
        <motion.circle
          cx="330" cy="90" r="30" fill="#FBBC05" stroke="#1A1A1A" strokeWidth="3"
          animate={{ y: [0, 8, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M330 310L360 360H300L330 310Z" fill="#34A853" stroke="#1A1A1A" strokeWidth="3"
          animate={{ rotate: [0, -15, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.rect
          x="30" y="290" width="70" height="35" rx="17.5" fill="#4285F4" stroke="#1A1A1A" strokeWidth="3"
          animate={{ x: [0, 10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Central Workshop Character 1 (Left - Blue) */}
        <g id="char-left">
          {/* Body */}
          <path d="M70 260C70 220 100 200 130 200C160 200 190 220 190 260V280H70V260Z" fill="#4285F4" stroke="#1A1A1A" strokeWidth="3.5" />
          {/* Head */}
          <circle cx="130" cy="140" r="36" fill="#FCE8E6" stroke="#1A1A1A" strokeWidth="3.5" />
          {/* Hair (Rounded doodle look) */}
          <path d="M94 135C94 110 110 94 130 94C150 94 166 110 166 135V140H94V135Z" fill="#78350F" stroke="#1A1A1A" strokeWidth="3.5" />
          {/* Face Elements */}
          <circle cx="118" cy="140" r="3.5" fill="#1A1A1A" />
          <circle cx="142" cy="140" r="3.5" fill="#1A1A1A" />
          <path d="M125 152C125 152 127 156 130 156C133 156 135 152 135 152" stroke="#1A1A1A" strokeWidth="3.5" strokeLinecap="round" />
          {/* Glasses */}
          <rect x="110" y="133" width="16" height="12" rx="4" stroke="#1A1A1A" strokeWidth="3.5" fill="none" />
          <rect x="134" y="133" width="16" height="12" rx="4" stroke="#1A1A1A" strokeWidth="3.5" fill="none" />
          <line x1="126" y1="139" x2="134" y2="139" stroke="#1A1A1A" strokeWidth="3.5" />
        </g>

        {/* Central Workshop Character 2 (Right - Yellow) */}
        <g id="char-right">
          {/* Body */}
          <path d="M210 260C210 220 240 200 270 200C300 200 330 220 330 260V280H210V260Z" fill="#FBBC05" stroke="#1A1A1A" strokeWidth="3.5" />
          {/* Head */}
          <circle cx="270" cy="140" r="36" fill="#E8F0FE" stroke="#1A1A1A" strokeWidth="3.5" />
          {/* Hair */}
          <path d="M234 130C234 112 250 96 270 96C290 96 306 112 306 130H234Z" fill="#1A1A1A" stroke="#1A1A1A" strokeWidth="3.5" />
          {/* Cap */}
          <path d="M240 106C250 90 280 86 296 100L314 96" stroke="#EA4335" strokeWidth="4.5" strokeLinecap="round" />
          {/* Face Elements */}
          <circle cx="258" cy="140" r="3.5" fill="#1A1A1A" />
          <circle cx="282" cy="140" r="3.5" fill="#1A1A1A" />
          <path d="M264 152C268 158 274 158 276 152" stroke="#1A1A1A" strokeWidth="3.5" strokeLinecap="round" />
        </g>

        {/* Laptop In Between (Material style, floating) */}
        <motion.g
          id="laptop"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Screen */}
          <rect x="140" y="210" width="120" height="70" rx="8" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="3.5" />
          {/* Code lines doodle on screen */}
          <rect x="155" y="225" width="40" height="8" rx="4" fill="#34A853" stroke="#1A1A1A" strokeWidth="2" />
          <rect x="155" y="240" width="70" height="8" rx="4" fill="#4285F4" stroke="#1A1A1A" strokeWidth="2" />
          <rect x="155" y="255" width="55" height="8" rx="4" fill="#EA4335" stroke="#1A1A1A" strokeWidth="2" />
          {/* Keyboard base */}
          <path d="M125 280H275C275 280 270 294 260 294H140C130 294 125 280 125 280Z" fill="#F1F3F4" stroke="#1A1A1A" strokeWidth="3.5" />
          <line x1="180" y1="287" x2="220" y2="287" stroke="#1A1A1A" strokeWidth="3.5" strokeLinecap="round" />
        </motion.g>

        {/* Floating Sparks, Dots and Stars */}
        <g id="accents">
          <circle cx="200" cy="70" r="3" fill="#1A1A1A" />
          <circle cx="210" cy="74" r="1.5" fill="#1A1A1A" />
          <circle cx="195" cy="80" r="2" fill="#1A1A1A" />
          {/* Star 1 */}
          <path d="M90 60L93 66L99 67L94 72L95 78L90 75L85 78L86 72L81 67L87 66L90 60Z" fill="#FBBC05" stroke="#1A1A1A" strokeWidth="2" />
          {/* Star 2 */}
          <path d="M300 220L302.5 225L307.5 226L303.5 230L304.5 235L300 232.5L295.5 235L296.5 230L292.5 226L297.5 225L300 220Z" fill="#EA4335" stroke="#1A1A1A" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
};
