"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  size: number;
  speed: number;
  drift: number;
  phase: number;
  opacity: number;
  glow: boolean;
  kind: "dust" | "petal";
  color: string;
  rotation: number;
  spin: number;
};

export function RoyalAtmosphere({
  variant = "hero",
}: {
  variant?: "hero" | "footer";
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const activeCanvas: HTMLCanvasElement = canvas;
    const context = activeCanvas.getContext("2d", { alpha: true });
    if (!context) return;
    const drawingContext: CanvasRenderingContext2D = context;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const mobile = window.matchMedia("(max-width: 640px)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let inViewport = true;
    let visible = document.visibilityState === "visible";

    function populate() {
      particles.length = 0;
      const dustCount =
        variant === "footer" ? (mobile ? 16 : 32) : mobile ? 48 : 180;
      const petalCount = variant === "footer" ? 0 : mobile ? 6 : 18;

      for (let index = 0; index < dustCount + petalCount; index += 1) {
        const isPetal = index >= dustCount;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: isPetal
            ? 2.4 + Math.random() * (mobile ? 2 : 3.2)
            : 0.45 + Math.random() * 1.5,
          speed: isPetal
            ? 0.2 + Math.random() * 0.5
            : 0.06 + Math.random() * 0.18,
          drift: isPetal ? 0.25 + Math.random() * 0.8 : Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2,
          opacity: isPetal
            ? 0.12 + Math.random() * 0.22
            : 0.15 + Math.random() * 0.5,
          glow: !isPetal && Math.random() > 0.88,
          kind: isPetal ? "petal" : "dust",
          color:
            Math.random() > 0.52
              ? "rgba(201, 111, 121,"
              : "rgba(219, 169, 75,",
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.012,
        });
      }
    }

    function draw() {
      drawingContext.clearRect(0, 0, width, height);

      for (const particle of particles) {
        if (!reducedMotion) {
          particle.y += particle.speed;
          particle.x +=
            Math.sin(particle.phase + particle.y * 0.008) * particle.drift;
          particle.rotation += particle.spin;
          if (particle.y > height + 12) {
            particle.y = -12;
            particle.x = Math.random() * width;
          }
          if (particle.x < -12) particle.x = width + 12;
          if (particle.x > width + 12) particle.x = -12;
        }

        const shimmer =
          particle.opacity *
          (0.72 + Math.sin(particle.phase + particle.y * 0.018) * 0.28);
        drawingContext.save();
        drawingContext.globalAlpha = shimmer;

        if (particle.kind === "petal") {
          drawingContext.translate(particle.x, particle.y);
          drawingContext.rotate(particle.rotation);
          drawingContext.fillStyle = `${particle.color}${shimmer})`;
          drawingContext.beginPath();
          drawingContext.moveTo(0, -particle.size);
          drawingContext.bezierCurveTo(
            particle.size * 1.1,
            -particle.size * 0.65,
            particle.size * 1.05,
            particle.size * 0.65,
            0,
            particle.size,
          );
          drawingContext.bezierCurveTo(
            -particle.size * 1.05,
            particle.size * 0.65,
            -particle.size * 1.1,
            -particle.size * 0.65,
            0,
            -particle.size,
          );
          drawingContext.fill();
        } else {
          drawingContext.fillStyle = "rgba(239, 207, 128, 1)";
          if (particle.glow) {
            drawingContext.shadowColor = "rgba(242, 205, 119, .85)";
            drawingContext.shadowBlur = 8;
          }
          drawingContext.beginPath();
          drawingContext.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          drawingContext.fill();
        }

        drawingContext.restore();
      }
    }

    function resize() {
      const bounds = activeCanvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      if (!width || !height) return;
      activeCanvas.width = Math.round(width * dpr);
      activeCanvas.height = Math.round(height * dpr);
      drawingContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      populate();
      draw();
    }

    function animate() {
      animationFrame = 0;
      if (reducedMotion || !inViewport || !visible) return;
      draw();
      animationFrame = window.requestAnimationFrame(animate);
    }

    function startAnimation() {
      if (!animationFrame && !reducedMotion && inViewport && visible) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    }

    function updateVisibility() {
      visible = document.visibilityState === "visible";
      if (visible) {
        startAnimation();
      } else if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
    }

    resize();
    startAnimation();
    document.addEventListener("visibilitychange", updateVisibility);
    window.addEventListener("resize", resize, { passive: true });

    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      if (inViewport) {
        startAnimation();
      } else if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
    });
    observer.observe(activeCanvas);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
      window.removeEventListener("resize", resize);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`royal-atmosphere royal-atmosphere--${variant}`}
    />
  );
}
