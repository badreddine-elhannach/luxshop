import { useEffect, useRef } from 'react';

export interface ParticleRaysProps {
  /** Hex color of the volumetric light rays */
  color?: string;
  /** Hex color of the drifting particles */
  particleColor?: string;
  /** Number of fanning light rays */
  rayCount?: number;
  /** Number of drifting particles */
  particleCount?: number;
  /** How brightly particles sparkle near the cursor (0 disables sparkle) */
  sparkle?: number;
  /** Sparkle hover radius as a fraction of the container's shorter side */
  hoverRadius?: number;
  /** Strength of opening and click/tap ripples (0 disables ripples) */
  rippleStrength?: number;
  /** Propagation speed multiplier for ripples */
  rippleSpeed?: number;
  /** Overall opacity multiplier for the effect */
  opacity?: number;
  /** Additional classes for positioning */
  className?: string;
}

interface Ray {
  angleOffset: number;
  spread: number;
  phase: number;
  speed: number;
  intensity: number;
  lengthFactor: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  depth: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  bornAt: number;
  strength: number;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num) || full.length !== 6) {
    return { r: 255, g: 77, b: 61 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function createRays(count: number): Ray[] {
  return Array.from({ length: count }, (_, i) => {
    const t = count > 1 ? i / (count - 1) : 0.5;
    // Deterministic seeded variation across the fan so rays feel organic yet balanced
    const seed = Math.sin((i + 1) * 12.9898) * 43758.5453;
    const rand = seed - Math.floor(seed);
    return {
      angleOffset: (t - 0.5) * 1.45 + (rand - 0.5) * 0.08,
      spread: 0.045 + rand * 0.075,
      phase: rand * Math.PI * 2,
      speed: 0.28 + rand * 0.35,
      intensity: 0.45 + rand * 0.55,
      lengthFactor: 0.72 + rand * 0.38,
    };
  });
}

function createParticles(count: number, width: number, height: number): Particle[] {
  return Array.from({ length: count }, () => {
    const depth = 0.35 + Math.random() * 0.65;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18 * depth,
      vy: (-0.06 - Math.random() * 0.18) * depth,
      size: 1 + depth * 2.1,
      baseAlpha: 0.18 + Math.random() * 0.42,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.8 + Math.random() * 1.8,
      depth,
    };
  });
}

/**
 * ParticleRays — Raycast-inspired volumetric light rays combined with drifting
 * particles, cursor-proximity sparkling, and interactive click/tap ripple waves.
 */
export function ParticleRays({
  color = '#ff4d3d',
  particleColor = '#ff9270',
  rayCount = 16,
  particleCount = 110,
  sparkle = 1,
  hoverRadius = 0.16,
  rippleStrength = 1,
  rippleSpeed = 1,
  opacity = 1,
  className = '',
}: ParticleRaysProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const rayRgb = hexToRgb(color);
    const particleRgb = hexToRgb(particleColor);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const rays = createRays(rayCount);
    let particles = createParticles(particleCount, width, height);
    const ripples: Ripple[] = [];

    const pointer = {
      x: width * 0.5,
      y: height * 0.35,
      active: false,
      targetX: width * 0.5,
      targetY: height * 0.35,
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || window.innerWidth);
      height = Math.max(1, rect.height || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        particles = createParticles(particleCount, width, height);
      } else {
        for (const p of particles) {
          p.x = Math.min(width, Math.max(0, p.x));
          p.y = Math.min(height, Math.max(0, p.y));
        }
      }
    };

    resize();

    // Opening ripple on mount
    if (rippleStrength > 0 && !prefersReducedMotion) {
      ripples.push({
        x: width * 0.5,
        y: height * 0.08,
        radius: 0,
        bornAt: performance.now(),
        strength: rippleStrength * 0.85,
      });
    }

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.targetX = event.clientX - rect.left;
      pointer.targetY = event.clientY - rect.top;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (rippleStrength <= 0 || prefersReducedMotion) {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      ripples.push({
        x,
        y,
        radius: 0,
        bornAt: performance.now(),
        strength: rippleStrength,
      });
      if (ripples.length > 5) {
        ripples.shift();
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    let rafId = 0;

    const renderFrame = (now: number) => {
      const timeSec = now * 0.001;
      const maxDim = Math.max(width, height);
      const minDim = Math.min(width, height);
      const effectRadius = minDim * hoverRadius;

      // Smooth pointer tracking
      pointer.x += (pointer.targetX - pointer.x) * 0.12;
      pointer.y += (pointer.targetY - pointer.y) * 0.12;

      ctx.clearRect(0, 0, width, height);

      // Update active ripples
      const maxRippleRadius = Math.hypot(width, height) * 0.95;
      const speedPxPerSec = 420 * Math.max(0, rippleSpeed);
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rip = ripples[i];
        const ageSec = Math.max(0, (now - rip.bornAt) * 0.001);
        rip.radius = ageSec * speedPxPerSec;
        if (rip.radius > maxRippleRadius || ageSec > 3.6) {
          ripples.splice(i, 1);
        }
      }

      // Origin glow at top center slightly skewed toward pointer
      const pointerLean = pointer.active
        ? ((pointer.x - width * 0.5) / width) * 0.14
        : 0;
      const originX = width * (0.5 + pointerLean * 0.4);
      const originY = -height * 0.08;

      // Soft ambient source halo
      const sourceGlow = ctx.createRadialGradient(
        originX,
        Math.max(0, originY + height * 0.04),
        0,
        originX,
        Math.max(0, originY + height * 0.04),
        minDim * 0.68,
      );
      sourceGlow.addColorStop(
        0,
        `rgba(${rayRgb.r}, ${rayRgb.g}, ${rayRgb.b}, ${0.18 * opacity})`,
      );
      sourceGlow.addColorStop(
        0.45,
        `rgba(${particleRgb.r}, ${particleRgb.g}, ${particleRgb.b}, ${0.07 * opacity})`,
      );
      sourceGlow.addColorStop(1, `rgba(${rayRgb.r}, ${rayRgb.g}, ${rayRgb.b}, 0)`);
      ctx.fillStyle = sourceGlow;
      ctx.fillRect(0, 0, width, height);

      // Volumetric fanning rays
      const baseAngle = Math.PI * 0.5;
      for (const ray of rays) {
        const sway = prefersReducedMotion
          ? 0
          : Math.sin(timeSec * ray.speed + ray.phase) * 0.045;
        const pulse = prefersReducedMotion
          ? 0.85
          : 0.72 + Math.sin(timeSec * ray.speed * 1.4 + ray.phase) * 0.28;

        const centerAngle = baseAngle + ray.angleOffset + sway + pointerLean * 0.45;
        const halfSpread = ray.spread * 0.5;
        const length = maxDim * ray.lengthFactor;

        const x1 = originX + Math.cos(centerAngle - halfSpread) * length;
        const y1 = originY + Math.sin(centerAngle - halfSpread) * length;
        const x2 = originX + Math.cos(centerAngle + halfSpread) * length;
        const y2 = originY + Math.sin(centerAngle + halfSpread) * length;

        const midX = (x1 + x2) * 0.5;
        const midY = (y1 + y2) * 0.5;

        const rayAlpha = 0.095 * ray.intensity * pulse * opacity;
        const grad = ctx.createLinearGradient(originX, originY, midX, midY);
        grad.addColorStop(0, `rgba(${rayRgb.r}, ${rayRgb.g}, ${rayRgb.b}, ${rayAlpha * 1.6})`);
        grad.addColorStop(
          0.35,
          `rgba(${particleRgb.r}, ${particleRgb.g}, ${particleRgb.b}, ${rayAlpha * 0.95})`,
        );
        grad.addColorStop(1, `rgba(${rayRgb.r}, ${rayRgb.g}, ${rayRgb.b}, 0)`);

        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Draw expanding ripple rings
      for (const rip of ripples) {
        if (rip.radius <= 0) {
          continue;
        }
        const progress = rip.radius / maxRippleRadius;
        const ringAlpha = Math.max(0, (1 - progress) * 0.28 * rip.strength * opacity);
        if (ringAlpha <= 0.004) {
          continue;
        }
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rayRgb.r}, ${rayRgb.g}, ${rayRgb.b}, ${ringAlpha})`;
        ctx.lineWidth = 2 + (1 - progress) * 2.5;
        ctx.stroke();
      }

      // Update & draw particles with hover sparkle + ripple excitation
      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) {
            p.x = width + 12;
          } else if (p.x > width + 12) {
            p.x = -12;
          }
        }

        const twinkle = prefersReducedMotion
          ? 0.8
          : 0.55 + Math.sin(timeSec * p.twinkleSpeed + p.twinklePhase) * 0.45;

        // Cursor sparkle factor
        let sparkleBoost = 0;
        if (sparkle > 0 && pointer.active && effectRadius > 0) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < effectRadius) {
            const norm = 1 - dist / effectRadius;
            sparkleBoost = norm * norm * sparkle;
          }
        }

        // Ripple excitation factor
        let rippleBoost = 0;
        for (const rip of ripples) {
          const dist = Math.hypot(p.x - rip.x, p.y - rip.y);
          const band = Math.abs(dist - rip.radius);
          if (band < 68) {
            const progress = rip.radius / maxRippleRadius;
            const wave = (1 - band / 68) * (1 - progress) * rip.strength;
            rippleBoost = Math.max(rippleBoost, wave);
          }
        }

        const alpha = Math.min(
          0.95,
          (p.baseAlpha * twinkle + sparkleBoost * 0.7 + rippleBoost * 0.65) * opacity,
        );
        const radius = Math.max(
          0.1,
          p.size * (1 + sparkleBoost * 0.9 + rippleBoost * 0.75),
        );

        // Soft outer halo for bright particles
        if (sparkleBoost > 0.12 || rippleBoost > 0.12 || p.size > 2.3) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 2.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${particleRgb.r}, ${particleRgb.g}, ${particleRgb.b}, ${alpha * 0.24})`;
          ctx.fill();
        }

        // Particle core
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle =
          sparkleBoost > 0.35 || rippleBoost > 0.35
            ? `rgba(${rayRgb.r}, ${rayRgb.g}, ${rayRgb.b}, ${alpha})`
            : `rgba(${particleRgb.r}, ${particleRgb.g}, ${particleRgb.b}, ${alpha})`;
        ctx.fill();

        // Crisp 4-point star flare when sparkling near cursor or hit by a ripple
        if (sparkleBoost > 0.38 || rippleBoost > 0.45) {
          const flareLen = radius * (2.6 + sparkleBoost * 2.4 + rippleBoost * 1.6);
          ctx.strokeStyle = `rgba(${rayRgb.r}, ${rayRgb.g}, ${rayRgb.b}, ${alpha * 0.8})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x - flareLen, p.y);
          ctx.lineTo(p.x + flareLen, p.y);
          ctx.moveTo(p.x, p.y - flareLen);
          ctx.lineTo(p.x, p.y + flareLen);
          ctx.stroke();
        }
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [
    color,
    particleColor,
    rayCount,
    particleCount,
    sparkle,
    hoverRadius,
    rippleStrength,
    rippleSpeed,
    opacity,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
