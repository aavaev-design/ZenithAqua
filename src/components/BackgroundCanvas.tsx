"use client";

import { useEffect, useRef } from "react";

interface BackgroundCanvasProps {
  images: HTMLImageElement[];
  currentFrame: number;
}

export default function BackgroundCanvas({ images, currentFrame }: BackgroundCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>(images);
  const currentFrameRef = useRef<number>(currentFrame);

  // Keep references updated to avoid re-triggering the resize listener lifecycle
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    currentFrameRef.current = currentFrame;
    
    const canvas = canvasRef.current;
    if (!canvas || !images || images.length === 0) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const imgIndex = Math.max(0, Math.min(currentFrame - 1, images.length - 1));
    const img = images[imgIndex];
    if (!img) return;

    const draw = () => {
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const imgWidth = img.naturalWidth || img.width;
      const imgHeight = img.naturalHeight || img.height;

      if (imgWidth === 0 || imgHeight === 0) return;

      const imgRatio = imgWidth / imgHeight;
      const canvasRatio = canvasWidth / canvasHeight;

      let drawWidth = canvasWidth;
      let drawHeight = canvasHeight;
      let offsetX = 0;
      let offsetY = 0;

      if (canvasRatio > imgRatio) {
        // Canvas is wider than image: fit width, offset height
        drawHeight = canvasWidth / imgRatio;
        offsetY = (canvasHeight - drawHeight) / 2;
      } else {
        // Canvas is taller than image: fit height, offset width
        drawWidth = canvasHeight * imgRatio;
        offsetX = (canvasWidth - drawWidth) / 2;
      }

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    };

    if (img.complete) {
      draw();
    } else {
      img.onload = draw;
    }
  }, [currentFrame, images]);

  // Sizing and initial rendering setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      // Trigger instant redraw of the current frame on resize
      const ctx = canvas.getContext("2d");
      const currentImages = imagesRef.current;
      const frameIdx = currentFrameRef.current;
      if (!ctx || !currentImages || currentImages.length === 0) return;

      const imgIndex = Math.max(0, Math.min(frameIdx - 1, currentImages.length - 1));
      const img = currentImages[imgIndex];
      if (!img) return;

      const draw = () => {
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const imgWidth = img.naturalWidth || img.width;
        const imgHeight = img.naturalHeight || img.height;

        if (imgWidth === 0 || imgHeight === 0) return;

        const imgRatio = imgWidth / imgHeight;
        const canvasRatio = canvasWidth / canvasHeight;

        let drawWidth = canvasWidth;
        let drawHeight = canvasHeight;
        let offsetX = 0;
        let offsetY = 0;

        if (canvasRatio > imgRatio) {
          drawHeight = canvasWidth / imgRatio;
          offsetY = (canvasHeight - drawHeight) / 2;
        } else {
          drawWidth = canvasHeight * imgRatio;
          offsetX = (canvasWidth - drawWidth) / 2;
        }

        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      };

      if (img.complete) {
        draw();
      } else {
        img.onload = draw;
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-screen h-screen z-0 pointer-events-none object-cover"
    />
  );
}
