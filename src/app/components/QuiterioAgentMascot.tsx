import React, { useRef, useEffect, useState } from "react";

type Props = {
  size?: number;
  mood?: "idle" | "talking" | "happy";
  className?: string;
};

export function QuiterioAgentMascot({ size = 56, mood = "idle", className = "" }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, []);

  const isTalking = mood === "talking";
  const isHappy = mood === "happy";
  const moodClass = isTalking ? "is-talking" : isHappy ? "is-happy" : "is-idle";

  return (
    <div
      className={`quiterio-agent group relative select-none inline-flex items-center justify-center bg-transparent border-none p-0 cursor-pointer ${
        isTalking ? "is-talking-container" : ""
      } ${className}`}
      style={{ width: size, height: size }}
      aria-label="Quitério, o gato leitor"
    >
      {/* Pure kitten with transparent background, scaling and pulsing animation */}
      <div
        className={`relative w-full h-full bg-transparent flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${
          isTalking ? "quiterio-talking-pulse" : "drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]"
        }`}
      >
        {!videoError ? (
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            onError={() => setVideoError(true)}
            poster="/assets/aistudio/agato_cat_only_poster.png"
            className={`w-full h-full object-contain pointer-events-none transition-transform ${moodClass}`}
            style={{ pointerEvents: 'none' }}
          >
            <source src="/assets/aistudio/agato_cat_only.webm" type="video/webm" />
            <source src="/assets/aistudio/agato_8ff24b60.mp4" type="video/mp4" />
          </video>
        ) : (
          <img
            src="/assets/aistudio/agato_cat_only.gif"
            alt="Quitério"
            className={`w-full h-full object-contain pointer-events-none ${moodClass}`}
            style={{ pointerEvents: 'none' }}
          />
        )}

        {/* Transparent overlay blocker to prevent Edge/Chrome Visual Search / camera icon injection */}
        <div className="absolute inset-0 z-20 bg-transparent pointer-events-none" aria-hidden="true" />
      </div>

      <style>{`
        .quiterio-agent,
        .quiterio-agent * {
          -webkit-user-select: none;
          user-select: none;
        }
        .quiterio-agent video,
        .quiterio-agent img {
          pointer-events: none !important;
        }

        /* Efeito de pulsar levemente na escala quando processando/falando */
        .quiterio-talking-pulse {
          animation: qa-talk-pulse 1.15s ease-in-out infinite;
        }

        @keyframes qa-talk-pulse {
          0%, 100% {
            transform: scale(1) translateY(0);
            filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.5));
          }
          45% {
            transform: scale(1.10) translateY(-5px);
            filter: drop-shadow(0 14px 24px rgba(245, 158, 11, 0.55));
          }
          75% {
            transform: scale(1.05) translateY(-2px);
            filter: drop-shadow(0 10px 18px rgba(245, 158, 11, 0.4));
          }
        }

        .quiterio-agent video.is-idle,
        .quiterio-agent img.is-idle {
          animation: qa-breathe 3s ease-in-out infinite;
        }
        .quiterio-agent:hover video,
        .quiterio-agent:hover img {
          animation: qa-hover 1.8s ease-in-out infinite;
        }
        .quiterio-agent video.is-happy,
        .quiterio-agent img.is-happy {
          animation: qa-happy 1.2s ease-in-out infinite;
        }

        @keyframes qa-breathe {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-4px) scale(1.03); }
        }
        @keyframes qa-hover {
          0%, 100% { transform: translateY(0) scale(1.05); }
          50% { transform: translateY(-6px) scale(1.1); }
        }
        @keyframes qa-happy {
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
          25% { transform: translateY(-10px) rotate(-4deg) scale(1.08); }
          75% { transform: translateY(-10px) rotate(4deg) scale(1.08); }
        }
        @media (prefers-reduced-motion: reduce) {
          .quiterio-agent video,
          .quiterio-agent img,
          .quiterio-talking-pulse {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
