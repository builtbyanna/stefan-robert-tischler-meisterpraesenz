"use client";

import { useEffect, useRef, useState } from "react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

interface LottieAnimationProps {
  animationData: object;
  className?: string;
  loop?: boolean;
  autoplay?: boolean;
  playOnView?: boolean;
}

export function LottieAnimation({
  animationData,
  className = "",
  loop = true,
  autoplay = true,
  playOnView = true,
}: LottieAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<unknown>(null);
  const [scrollRef, isInView] = useScrollAnimation<HTMLDivElement>();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let lottieInstance: typeof import("lottie-web").default | null = null;

    const loadLottie = async () => {
      const lottie = (await import("lottie-web")).default;
      lottieInstance = lottie;

      if (containerRef.current && !animationRef.current) {
        animationRef.current = lottie.loadAnimation({
          container: containerRef.current,
          renderer: "svg",
          loop,
          autoplay: playOnView ? false : autoplay,
          animationData,
        });
        setIsLoaded(true);
      }
    };

    loadLottie();

    return () => {
      if (animationRef.current && lottieInstance) {
        (animationRef.current as { destroy: () => void }).destroy();
        animationRef.current = null;
      }
    };
  }, [animationData, loop, autoplay, playOnView]);

  useEffect(() => {
    if (playOnView && isLoaded && animationRef.current) {
      const anim = animationRef.current as { play: () => void; pause: () => void };
      if (isInView) {
        anim.play();
      } else {
        anim.pause();
      }
    }
  }, [isInView, isLoaded, playOnView]);

  return (
    <div ref={scrollRef} className={className}>
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}

// Animated Icon Component with built-in animations
export function AnimatedIcon({
  icon,
  className = "",
  size = 48,
}: {
  icon: "checkmark" | "tools" | "home" | "star" | "phone" | "email";
  className?: string;
  size?: number;
}) {
  const [ref, isInView] = useScrollAnimation<HTMLDivElement>();

  const iconAnimations: Record<string, object> = {
    checkmark: {
      v: "5.5.7",
      fr: 60,
      ip: 0,
      op: 60,
      w: 100,
      h: 100,
      nm: "Checkmark",
      ddd: 0,
      assets: [],
      layers: [
        {
          ddd: 0,
          ind: 1,
          ty: 4,
          nm: "Check",
          sr: 1,
          ks: {
            o: { a: 0, k: 100 },
            r: { a: 0, k: 0 },
            p: { a: 0, k: [50, 50, 0] },
            a: { a: 0, k: [0, 0, 0] },
            s: { a: 0, k: [100, 100, 100] },
          },
          shapes: [
            {
              ty: "gr",
              it: [
                {
                  ind: 0,
                  ty: "sh",
                  ks: {
                    a: 0,
                    k: {
                      i: [[0, 0], [0, 0], [0, 0]],
                      o: [[0, 0], [0, 0], [0, 0]],
                      v: [[-20, 0], [-5, 15], [25, -15]],
                      c: false,
                    },
                  },
                },
                {
                  ty: "st",
                  c: { a: 0, k: [0.85, 0.47, 0.02, 1] },
                  o: { a: 0, k: 100 },
                  w: { a: 0, k: 6 },
                  lc: 2,
                  lj: 2,
                },
                {
                  ty: "tm",
                  s: { a: 0, k: 0 },
                  e: {
                    a: 1,
                    k: [
                      { i: { x: [0.25], y: [1] }, o: { x: [0.75], y: [0] }, t: 15, s: [0] },
                      { t: 45, s: [100] },
                    ],
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    tools: {
      v: "5.5.7",
      fr: 60,
      ip: 0,
      op: 120,
      w: 100,
      h: 100,
      nm: "Tools",
      ddd: 0,
      assets: [],
      layers: [
        {
          ddd: 0,
          ind: 1,
          ty: 4,
          nm: "Wrench",
          sr: 1,
          ks: {
            o: { a: 0, k: 100 },
            r: {
              a: 1,
              k: [
                { i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] }, t: 0, s: [-15] },
                { i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] }, t: 30, s: [15] },
                { i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] }, t: 60, s: [-15] },
                { i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] }, t: 90, s: [15] },
                { t: 120, s: [-15] },
              ],
            },
            p: { a: 0, k: [50, 50, 0] },
            a: { a: 0, k: [0, 0, 0] },
            s: { a: 0, k: [100, 100, 100] },
          },
          shapes: [
            {
              ty: "gr",
              it: [
                {
                  ty: "rc",
                  d: 1,
                  s: { a: 0, k: [8, 40] },
                  p: { a: 0, k: [0, 0] },
                  r: { a: 0, k: 4 },
                },
                {
                  ty: "fl",
                  c: { a: 0, k: [0.85, 0.47, 0.02, 1] },
                  o: { a: 0, k: 100 },
                },
              ],
            },
          ],
        },
      ],
    },
    home: {
      v: "5.5.7",
      fr: 60,
      ip: 0,
      op: 60,
      w: 100,
      h: 100,
      nm: "Home",
      ddd: 0,
      assets: [],
      layers: [],
    },
    star: {
      v: "5.5.7",
      fr: 60,
      ip: 0,
      op: 60,
      w: 100,
      h: 100,
      nm: "Star",
      ddd: 0,
      assets: [],
      layers: [],
    },
    phone: {
      v: "5.5.7",
      fr: 60,
      ip: 0,
      op: 60,
      w: 100,
      h: 100,
      nm: "Phone",
      ddd: 0,
      assets: [],
      layers: [],
    },
    email: {
      v: "5.5.7",
      fr: 60,
      ip: 0,
      op: 60,
      w: 100,
      h: 100,
      nm: "Email",
      ddd: 0,
      assets: [],
      layers: [],
    },
  };

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${
        isInView ? "opacity-100 scale-100" : "opacity-0 scale-75"
      } ${className}`}
      style={{ width: size, height: size }}
    >
      <LottieAnimation
        animationData={iconAnimations[icon] || iconAnimations.checkmark}
        loop={icon === "tools"}
        playOnView={true}
      />
    </div>
  );
}
