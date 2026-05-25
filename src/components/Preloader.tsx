"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface PreloaderProps {
  onComplete: (images: HTMLImageElement[], isDesktop: boolean) => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    
    // Viewport width detection
    const isDesktopViewport = window.innerWidth >= 768;
    const totalFrames = 250;
    const loadedImages: HTMLImageElement[] = [];
    let loadedCount = 0;

    const padZero = (num: number): string => {
      return num.toString().padStart(3, "0");
    };

    const folder = isDesktopViewport ? "desktop" : "mobile";

    for (let i = 1; i <= totalFrames; i++) {
      const img = new Image();
      img.src = `/sequence/${folder}/frame-${padZero(i)}.jpg`;
      
      const onImageLoad = () => {
        loadedCount++;
        const currentPercent = Math.floor((loadedCount / totalFrames) * 100);
        setProgress(currentPercent);
        
        if (loadedCount === totalFrames) {
          // 400ms delay for a smooth visual ending transition
          setTimeout(() => {
            onComplete(loadedImages, isDesktopViewport);
          }, 400);
        }
      };

      const onImageError = () => {
        console.warn(`Failed to preload image: /sequence/${folder}/frame-${padZero(i)}.jpg`);
        onImageLoad(); // Proceed to not lock preloader on error
      };

      img.onload = onImageLoad;
      img.onerror = onImageError;
      loadedImages.push(img);
    }
  }, [onComplete]);

  if (!isMounted) {
    return (
      <div className="fixed inset-0 z-50 bg-[#030303] flex items-center justify-center select-none" />
    );
  }

  const formattedProgress = progress.toString().padStart(3, "0");

  return (
    <div className="fixed inset-0 z-50 bg-[#030303] flex flex-col items-center justify-center select-none">
      <div className="text-center font-mono tracking-widest text-[#f5f5f5]">
        <h2 className="text-xs uppercase tracking-[0.3em] text-neutral-500 mb-6 font-sans">
          Initializing Stream
        </h2>
        <div className="relative inline-block">
          <span className="text-6xl md:text-8xl font-light text-[#E9C176]">
            {formattedProgress}
          </span>
          <span className="text-xl md:text-2xl text-neutral-600 font-light ml-1">
            %
          </span>
        </div>
        <div className="w-48 h-[1px] bg-neutral-900 mx-auto mt-8 relative overflow-hidden">
          <motion.div
            className="absolute left-0 top-0 bottom-0 bg-[#E9C176]"
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: "easeOut", duration: 0.15 }}
          />
        </div>
        <p className="text-[10px] text-neutral-600 uppercase tracking-[0.25em] mt-4 font-sans">
          Zenith Aqua / Luxury Water
        </p>
      </div>
    </div>
  );
}
