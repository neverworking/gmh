import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Cleaned & fixed App.jsx
 * - Removed incorrect forwardRef patterns
 * - Fixed unused variables
 * - Added crypto.randomUUID fallback for IDs
 * - Kept behavior: message appears when tapCount >= TAP_THRESHOLD
 * - Ready for Vite production build (no stray function signatures)
 */

const BACKGROUND_URL =
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1920&auto=format&fit=crop";

const TAP_THRESHOLD = 5;

function generateId() {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch (e) {}
  return Math.random().toString(36).slice(2, 9);
}

export default function App() {
  const [tapCount, setTapCount] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [bursts, setBursts] = useState([]);
  const [message, setMessage] = useState("Good morning, my love 🌞💖");
  const containerRef = useRef(null);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Inter:wght@400;600;700&display=swap";
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  const showMessage = tapCount >= TAP_THRESHOLD;

  const handleTap = () => {
    const next = tapCount + 1;
    setTapCount(next);

    if (!modalOpen) setModalOpen(true);

    const heartsInBurst = Math.min(2 + next, 18) + (next >= TAP_THRESHOLD ? 6 : 0);
    const sizeBoost = next >= TAP_THRESHOLD ? 1.25 : 1;

    const newBurst = {
      id: generateId(),
      createdAt: Date.now(),
      count: heartsInBurst,
      sizeBoost,
    };

    setBursts((prev) => [...prev, newBurst]);

    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== newBurst.id));
    }, 2400);
  };

  const frameScale = useMemo(() => {
    if (!modalOpen) return 1;
    const base = 1 + Math.min(tapCount, TAP_THRESHOLD) * 0.02;
    return tapCount >= TAP_THRESHOLD ? base + 0.06 : base;
  }, [tapCount, modalOpen]);

  return (
    <div
      className="min-h-screen w-full overflow-hidden relative"
      style={{
        backgroundImage: `linear-gradient(0deg, rgba(0,0,0,0.35), rgba(0,0,0,0.2)), url(${BACKGROUND_URL})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <Sparkles />

      <div className="absolute inset-0 grid place-items-center p-4">
        <motion.div
          className="w-full max-w-[360px] sm:max-w-[420px] md:max-w-[460px] rounded-[28px] border border-white/25 bg-white/15 backdrop-blur-2xl shadow-[0_30px_80px_rgba(0,0,0,0.45)]"
          animate={{ scale: frameScale }}
          transition={{ type: "spring", stiffness: 180, damping: 18 }}
        >
          <div className="p-6 sm:p-7 md:p-8 flex flex-col items-center gap-6">
            <div className="flex items-center gap-2 text-white/90">
              <EmojiBadge>🌅</EmojiBadge>
              <span className="tracking-wide font-semibold">Good Morning Player</span>
              <EmojiBadge>💖</EmojiBadge>
            </div>

            <div className="w-full aspect-[4/5] rounded-2xl bg-white/35 border border-white/40 shadow-inner overflow-hidden grid place-items-center">
              {!modalOpen ? (
                <div className="text-center px-6 text-white/90">
                  <p className="text-lg sm:text-xl font-semibold">Tap to begin</p>
                  <p className="text-sm opacity-80">A little surprise awaits ✨</p>
                </div>
              ) : (
                <Artwork ref={containerRef} tapCount={tapCount} bursts={bursts} />
              )}
            </div>

            <motion.button
              onClick={handleTap}
              className="w-full select-none rounded-2xl py-3 text-lg font-semibold bg-white text-gray-900 shadow-lg hover:shadow-xl active:scale-[0.98] transition disabled:opacity-60"
              whileTap={{ scale: 0.98 }}
            >
              Tap!
            </motion.button>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="fixed inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showMessage && (
          <motion.div
            key="gm-msg"
            className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[92%] sm:w-[70%] md:w-[60%] lg:w-[50%]"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ type: "spring", stiffness: 150, damping: 16 }}
          >
            <div className="rounded-2xl bg-white/25 border border-white/30 backdrop-blur-xl p-4 sm:p-6 shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
              <EditableText value={message} onChange={setMessage} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* Small presentational components */

const EmojiBadge = ({ children }) => (
  <span className="text-xl leading-none inline-grid place-items-center h-8 w-8 rounded-full bg-white/30 border border-white/40 shadow">
    {children}
  </span>
);

/* Artwork: a simple container for heart bursts and tiny artwork */
function Artwork({ tapCount, bursts }) {
  const baseScale = tapCount >= TAP_THRESHOLD ? 1.25 : 1;

  return (
    <motion.div
      className="relative w-full h-full overflow-hidden"
      animate={{ scale: 1 + Math.min(tapCount, TAP_THRESHOLD) * 0.015 }}
      transition={{ type: "spring", stiffness: 200, damping: 18 }}
    >
      <motion.div
        className="absolute bottom-6 left-6 text-5xl select-none"
        animate={{ rotate: tapCount % 2 ? 2 : -2 }}
        transition={{ type: "spring", stiffness: 200, damping: 16 }}
      >
        <span>🙂</span>
      </motion.div>

      <div className="absolute inset-0">
        {bursts.map((burst) => (
          <HeartBurst key={burst.id} count={burst.count} sizeBoost={burst.sizeBoost * baseScale} />
        ))}
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <Twinkles />
      </div>
    </motion.div>
  );
}

/* Heart burst component - generates animated hearts */
function HeartBurst({ count, sizeBoost = 1 }) {
  const hearts = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI) / 1.2 - Math.PI / 2.4;
      const distance = 100 + Math.random() * 160;
      const x = Math.cos(angle) * distance;
      const y = -Math.abs(Math.sin(angle) * distance) - 40;
      const delay = Math.random() * 0.15;
      const duration = 1.2 + Math.random() * 0.7;
      const rotate = -20 + Math.random() * 40;
      const scale = (0.8 + Math.random() * 0.6) * sizeBoost;
      arr.push({ id: generateId(), x, y, delay, duration, rotate, scale });
    }
    return arr;
  }, [count, sizeBoost]);

  return (
    <>
      {hearts.map((h) => (
        <motion.span
          key={h.id}
          className="absolute left-1/2 bottom-10 text-2xl md:text-3xl select-none"
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.6 * h.scale }}
          animate={{ x: h.x, y: h.y, opacity: 1, rotate: h.rotate, scale: h.scale }}
          exit={{ opacity: 0 }}
          transition={{ delay: h.delay, duration: h.duration, ease: "easeOut" }}
        >
          💖
        </motion.span>
      ))}
    </>
  );
}

function Twinkles() {
  const dots = useMemo(
    () =>
      new Array(20).fill(0).map(() => ({
        id: generateId(),
        left: Math.random() * 100,
        top: Math.random() * 100,
        delay: Math.random() * 1.5,
        scale: 0.5 + Math.random() * 1.5,
      })),
    []
  );

  return (
    <>
      {dots.map((d) => (
        <motion.span
          key={d.id}
          className="absolute h-1.5 w-1.5 rounded-full bg-white/80 shadow-[0_0_12px_rgba(255,255,255,0.9)]"
          style={{ left: `${d.left}%`, top: `${d.top}%` }}
          animate={{ opacity: [0.2, 1, 0.2], scale: [0.6 * d.scale, 1 * d.scale, 0.6 * d.scale] }}
          transition={{ duration: 2.2, delay: d.delay, repeat: Infinity }}
        />
      ))}
    </>
  );
}

function Sparkles() {
  const shapes = useMemo(
    () => [
      { id: 1, size: 220, left: "-5%", top: "10%", blur: "blur-3xl", opacity: "opacity-30" },
      { id: 2, size: 180, left: "75%", top: "15%", blur: "blur-3xl", opacity: "opacity-25" },
      { id: 3, size: 260, left: "10%", bottom: "-8%", blur: "blur-3xl", opacity: "opacity-25" },
    ],
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {shapes.map((s) => (
        <motion.div
          key={s.id}
          className={`absolute rounded-full ${s.blur} ${s.opacity} bg-white`}
          style={{
            width: s.size,
            height: s.size,
            left: s.left,
            top: s.top,
            bottom: s.bottom,
          }}
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 6 + s.id, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

function EditableText({ value, onChange }) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="space-y-2">
      <label className="text-white/90 text-sm font-semibold tracking-wide">Your message (editable)</label>
      <div
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange(e.currentTarget.textContent ?? "")}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{ fontFamily: '"Great Vibes", cursive' }}
        className={`min-h-[56px] sm:min-h-[64px] outline-none text-3xl sm:text-4xl md:text-5xl leading-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)] ${
          focused ? "animate-pulse" : ""
        }`}
      >
        {value}
      </div>
      <p className="text-white/80 text-xs">Tip: click the text above to personalize it. It appears only after the final tap.</p>
    </div>
  );
}