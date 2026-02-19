// @ts-nocheck
"use client";

import React, { useEffect, useRef } from "react";

/**
 * TypeScript interface for the Liquid App instance
 */
export interface LiquidApp {
  loadImage(url: string): void;
  liquidPlane: {
    material: { metalness: number; roughness: number };
    uniforms: { displacementScale: { value: number } };
  };
  setRain(flag: boolean): void;
  dispose(): void;
}

export interface LiquidEffectAnimationProps {
  imageUrl?: string;
  metalness?: number;
  roughness?: number;
  displacement?: number;
  rain?: boolean;
}

export function LiquidEffectAnimation({
  imageUrl = "https://i.pinimg.com/1200x/38/71/c9/3871c9c7a6066df6763c97dc3285c907.jpg",
  metalness = 0.75,
  roughness = 0.25,
  displacement = 5,
  rain = false,
}: LiquidEffectAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scriptId = "liquid-script";
    let script = document.getElementById(scriptId) as HTMLScriptElement;

    const initLiquid = () => {
      if (typeof window !== "undefined" && window.LiquidBackground) {
        const app = window.LiquidBackground(canvas);
        app.loadImage(imageUrl);
        app.liquidPlane.material.metalness = metalness;
        app.liquidPlane.material.roughness = roughness;
        app.liquidPlane.uniforms.displacementScale.value = displacement;
        app.setRain(rain);
        window.__liquidApp = app;
      }
    };

    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.type = "module";
      script.src = "https://cdn.jsdelivr.net/npm/threejs-components@0.0.22/build/backgrounds/liquid1.min.js";
      script.onload = initLiquid;
      document.body.appendChild(script);
    } else {
      initLiquid();
    }

    return () => {
      if (window.__liquidApp && typeof window.__liquidApp.dispose === "function") {
        window.__liquidApp.dispose();
      }
    };
  }, [imageUrl, metalness, roughness, displacement, rain]);

  return (
    <div className="fixed inset-0 m-0 w-full h-full touch-none overflow-hidden -z-10">
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full"
      />
    </div>
  );
}

// Global declaration for Window object
declare global {
  interface Window {
    __liquidApp?: LiquidApp;
    LiquidBackground?: (canvas: HTMLCanvasElement) => LiquidApp;
  }
}

export {};
