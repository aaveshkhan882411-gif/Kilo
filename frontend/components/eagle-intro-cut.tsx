"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight } from "lucide-react"

/**
 * Sleek 3.4s opening storytelling cut (skippable anytime with Skip Intro ->):
 * - Snake ("YOUR CUSTOMER") slithers toward the burrow ("ANOTHER BRAND")
 * - Fierce RevPilot Eagle ("YOUR REVPILOT") swoops in and rescues the customer before it enters!
 * - Smoothly fades into the interactive BLUEBIRD x Eagle Hero.
 */
export function EagleIntroCut() {
  const [visible, setVisible] = useState(true)
  const [caught, setCaught] = useState(false)

  useEffect(() => {
    const tCatch = window.setTimeout(() => setCaught(true), 1550)
    const tDone = window.setTimeout(() => setVisible(false), 3550)
    return () => {
      window.clearTimeout(tCatch)
      window.clearTimeout(tDone)
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="eagle-intro-cut"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] overflow-hidden flex flex-col items-center justify-center px-5 select-none"
          style={{
            background:
              "radial-gradient(circle at 52% 38%, #E7F2F8 0%, #C5DCEB 38%, #8CA9BE 82%, #132236 100%)",
          }}
        >
          {/* Skip Button — always clickable */}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="fixed top-5 right-5 z-[110] inline-flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md border border-white px-4 py-1.5 text-xs font-bold text-[#102030] shadow-lg hover:bg-[#0F1A2A] hover:text-white transition"
          >
            <span>Skip Intro</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Subtle Editorial Top Caption */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="absolute top-12 sm:top-16 text-center px-4"
          >
            <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.24em] text-[#1D3550]">
              RevPilot Opening Sequence
            </span>
            <h2 className="font-serif-editorial text-2xl sm:text-4xl font-semibold text-[#0E2235] mt-1">
              {caught
                ? "Caught by RevPilot before they slipped away."
                : "Don’t let your customer enter another brand."}
            </h2>
          </motion.div>

          {/* Interactive Story Stage */}
          <div className="relative w-full max-w-4xl h-[340px] sm:h-[420px] flex items-center justify-center">
            {/* Competitor Burrow ("ANOTHER BRAND") bottom-right */}
            <div className="absolute bottom-4 right-4 sm:right-14 flex flex-col items-center">
              <div
                className="relative w-32 sm:w-44 h-12 sm:h-14 rounded-[100%] border-2 border-[#C8A27A]/60 shadow-[inset_0_12px_28px_rgba(0,0,0,0.92),0_12px_26px_rgba(12,24,38,0.45)] flex items-center justify-center"
                style={{ background: "radial-gradient(ellipse at center, #030508 40%, #1B2432 100%)" }}
              >
                <span className="font-mono-tech text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.16em] text-[#E5C59A]/85">
                  Another Brand
                </span>
              </div>
              <span className="text-[10px] font-medium text-[#1E3347] mt-1.5">Competitor Trap</span>
            </div>

            {/* Slithering Customer Target (Before Catch) */}
            <AnimatePresence>
              {!caught && (
                <motion.div
                  key="pre-catch-customer"
                  initial={{ x: -210, y: 118, opacity: 0 }}
                  animate={{ x: 145, y: 122, opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.75, y: 70 }}
                  transition={{ duration: 1.5, ease: [0.32, 0, 0.25, 1] }}
                  className="absolute flex items-center gap-2 rounded-full bg-[#101B2C] border border-[#C8A27A]/70 px-3.5 py-1.5 shadow-xl"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C8A27A] animate-pulse" />
                  <span className="font-mono-tech text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                    Your Customer
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Swooping Eagle intercepting & lifting Your Customer */}
            <motion.div
              initial={{ x: -340, y: -220, scale: 0.62, rotate: -14, opacity: 0 }}
              animate={
                caught
                  ? { x: 0, y: -28, scale: 1, rotate: 0, opacity: 1 }
                  : { x: 110, y: 36, scale: 0.88, rotate: 8, opacity: 1 }
              }
              transition={{
                duration: caught ? 0.85 : 1.45,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative w-[300px] sm:w-[490px] flex items-center justify-center"
            >
              <img
                src="/eagle/eagle-hunt-hero.webp"
                alt="RevPilot Eagle intercepting Your Customer"
                className="w-full h-auto object-contain drop-shadow-[0_28px_46px_rgba(12,28,50,0.38)]"
              />
              {caught && (
                <>
                  <motion.span
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.12 }}
                    className="absolute top-[10%] left-[8%] rounded-full bg-white/90 border border-white px-3 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] text-[#0E2235] shadow-md"
                  >
                    ● Your RevPilot
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.22 }}
                    style={{ backgroundColor: "rgba(15, 27, 42, 0.90)" }}
                    className="absolute bottom-[6%] right-[12%] rounded-full border border-[#C8A27A]/70 px-3 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] text-[#F5DEC0] shadow-lg"
                  >
                    ● Your Customer Saved
                  </motion.span>
                </>
              )}
            </motion.div>
          </div>

          {/* Bottom Progress Bar */}
          <div className="w-48 h-1 rounded-full bg-[#0E2235]/15 overflow-hidden mt-2">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 3.4, ease: "linear" }}
              style={{ transformOrigin: "0% 50%" }}
              className="h-full bg-gradient-to-r from-[#2563EB] to-[#C8A27A]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
