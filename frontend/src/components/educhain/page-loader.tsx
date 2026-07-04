"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";

// Ten ordered steps. The displayed step is derived from progress (0–100) so it
// always advances strictly in order, 1 → 10, in lock-step with the bar.
const STATUS_MESSAGES = [
  "Initializing blockchain...",
  "Connecting to Solana...",
  "Establishing secure channel...",
  "Loading credentials...",
  "Syncing on-chain registry...",
  "Verifying certificates...",
  "Decrypting identity vault...",
  "Finalizing session...",
  "Almost ready...",
  "Welcome to EduChainX",
];

const MIN_DISPLAY_MS = 3000;
const FADE_DURATION_MS = 700;

/** Full-screen branded loading overlay shown during page transitions. */
export function PageLoader() {
  const pathname = usePathname();
  const [phase, setPhase] = React.useState<"loading" | "fading" | "done">(() => {
    return pathname === "/" ? "loading" : "done";
  });
  const [progress, setProgress] = React.useState(0);
  const [isInitialLoad, setIsInitialLoad] = React.useState(true);

  // Step 1..10 derived straight from progress so messages never skip or stall.
  const stepCount = STATUS_MESSAGES.length;
  const stepIndex = Math.min(stepCount - 1, Math.floor((progress / 100) * stepCount));

  const startFadeOut = React.useCallback(() => {
    setPhase("fading");
    setTimeout(() => setPhase("done"), FADE_DURATION_MS);
  }, []);

  React.useEffect(() => {
    if (phase === "done") {
      setIsInitialLoad(false);
      return;
    }

    let mounted = true;
    const startTime = Date.now();

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      setProgress(Math.min((elapsed / MIN_DISPLAY_MS) * 100, 100));
    }, 30);

    const triggerFadeOut = () => {
      if (!mounted) return;
      const remaining = Math.max(0, MIN_DISPLAY_MS - (Date.now() - startTime));
      setTimeout(() => {
        if (mounted) {
          setProgress(100);
          startFadeOut();
          setIsInitialLoad(false);
        }
      }, remaining);
    };

    const handleReadyState = () => {
      if (document.readyState === "complete") triggerFadeOut();
    };

    if (document.readyState === "complete") {
      triggerFadeOut();
    } else {
      document.addEventListener("readystatechange", handleReadyState);
    }

    return () => {
      mounted = false;
      clearInterval(progressInterval);
      document.removeEventListener("readystatechange", handleReadyState);
    };
  }, [startFadeOut, phase]);

  React.useEffect(() => {
    if (isInitialLoad) return;

    const isLanding = pathname === "/";
    const isOnboardingFinished = typeof window !== "undefined" && sessionStorage.getItem("show_onboarding_loader") === "true";

    if (!isLanding && !isOnboardingFinished) {
      return;
    }

    setPhase("loading");
    setProgress(0);

    let mounted = true;
    const startTime = Date.now();

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      setProgress(Math.min((elapsed / MIN_DISPLAY_MS) * 100, 100));
    }, 30);

    const timeout = setTimeout(() => {
      if (mounted) {
        setProgress(100);
        startFadeOut();
        // Clear flag if it was an onboarding redirect
        if (typeof window !== "undefined" && sessionStorage.getItem("show_onboarding_loader") === "true") {
          sessionStorage.removeItem("show_onboarding_loader");
        }
      }
    }, MIN_DISPLAY_MS);

    return () => {
      mounted = false;
      clearInterval(progressInterval);
      clearTimeout(timeout);
    };
  }, [pathname, isInitialLoad, startFadeOut]);

  React.useEffect(() => {
    if (phase !== "done") {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center transition-opacity duration-700 ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{ backgroundColor: "#111111" }}
      aria-live="polite"
      aria-label="Loading EduChainX"
      role="status"
    >
      <Corner position="top-left" />
      <Corner position="top-right" />
      <Corner position="bottom-left" />
      <Corner position="bottom-right" />

      <NodeDot position="top-left" />
      <NodeDot position="top-right" />
      <NodeDot position="bottom-left" />
      <NodeDot position="bottom-right" />

      <div className="flex flex-col items-center gap-4 sm:gap-6 px-6">
        <div className="relative flex items-center justify-center w-28 h-28">
          <div className="absolute w-40 h-40 rounded-full animate-pulse-glow" />
          <div className="absolute w-28 h-28 rounded-full border-2 border-transparent border-t-[#E85E1D] border-r-[#E85E1D] animate-spin-slow" />
          <div className="absolute w-24 h-24 rounded-full border-2 border-transparent border-t-[#9E2102] border-l-[#9E2102] animate-spin-slow-reverse" />
          <div className="animate-float">
            <Image
              src="/favicon.ico"
              alt="EduChainX"
              width={64}
              height={64}
              className="w-16 h-16"
              priority
            />
          </div>
        </div>

        <div className="text-2xl font-black tracking-normal">
          <span className="text-white">Edu</span>
          <span style={{ color: "#E85E1D" }}>Chain</span>
          <span style={{ color: "#9E2102" }}>X</span>
        </div>

        <div className="flex flex-col items-center gap-1">
          <span className="text-[11px] font-semibold tracking-[2px] uppercase text-[#E85E1D]">
            Step {stepIndex + 1} / {stepCount}
          </span>
          <p className="text-sm text-[#737373] h-5 whitespace-nowrap">
            {STATUS_MESSAGES[stepIndex]}
          </p>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <div className="w-48 sm:w-[200px] h-1 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-100 ease-linear"
              style={{
                width: `${progress}%`,
                background: "linear-gradient(to right, #9E2102, #E85E1D)",
                boxShadow: progress > 0 ? "0 0 8px rgba(232,94,29,0.3)" : "none",
              }}
            />
          </div>
          <span className="text-xs text-[#737373] tabular-nums">
            {Math.round(progress)}%
          </span>
        </div>
      </div>
    </div>
  );
}

function Corner({ position }: { position: string }) {
  const base = "absolute w-6 h-6 sm:w-8 sm:h-8";
  const color = "#E85E1D";

  const placement: Record<string, string> = {
    "top-left": "top-4 left-4 sm:top-6 sm:left-6",
    "top-right": "top-4 right-4 sm:top-6 sm:right-6",
    "bottom-left": "bottom-4 left-4 sm:bottom-6 sm:left-6",
    "bottom-right": "bottom-4 right-4 sm:bottom-6 sm:right-6",
  };

  const borders: Record<string, React.CSSProperties> = {
    "top-left": { borderTop: `2px solid ${color}`, borderLeft: `2px solid ${color}` },
    "top-right": { borderTop: `2px solid ${color}`, borderRight: `2px solid ${color}` },
    "bottom-left": { borderBottom: `2px solid ${color}`, borderLeft: `2px solid ${color}` },
    "bottom-right": { borderBottom: `2px solid ${color}`, borderRight: `2px solid ${color}` },
  };

  return <div className={`${base} ${placement[position]}`} style={borders[position]} />;
}

function NodeDot({ position }: { position: string }) {
  const placement: Record<string, string> = {
    "top-left": "top-3.5 left-3.5 sm:top-5 sm:left-5",
    "top-right": "top-3.5 right-3.5 sm:top-5 sm:right-5",
    "bottom-left": "bottom-3.5 left-3.5 sm:bottom-5 sm:left-5",
    "bottom-right": "bottom-3.5 right-3.5 sm:bottom-5 sm:right-5",
  };

  return (
    <div className={`absolute ${placement[position]} w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full animate-node-blink`} />
  );
}
