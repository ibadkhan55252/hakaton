"use client";

import { useState, useRef } from "react";

export function ComparisonSlider({ before, after }) {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const newPos = ((e.clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, newPos)));
  };

  const handleTouchMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const newPos = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, newPos)));
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-lg bg-muted aspect-square cursor-ew-resize"
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
    >
      {/* After Image (Full) */}
      {after && (
        // Data-URL images (base64 in MongoDB) — next/image cannot optimize them.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={after}
          alt="After"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Before Image (Clipped) */}
      {before && (
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ width: `${sliderPos}%` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={before}
            alt="Before"
            className="absolute inset-0 w-screen h-full object-cover"
            style={{ width: `${(100 / sliderPos) * 100}%` }}
          />
        </div>
      )}

      {/* Slider Handle */}
      <div
        className="absolute top-0 bottom-0 w-1 bg-white shadow-lg"
        style={{ left: `${sliderPos}%`, transform: "translateX(-50%)" }}
      >
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
          <div className="flex gap-1">
            <div className="w-1 h-4 bg-gray-400 rounded-full" />
            <div className="w-1 h-4 bg-gray-400 rounded-full" />
          </div>
        </div>
      </div>

      {/* Labels */}
      <div className="absolute top-4 left-4 px-2 py-1 bg-black/50 text-white text-sm rounded">
        Before
      </div>
      <div className="absolute top-4 right-4 px-2 py-1 bg-black/50 text-white text-sm rounded">
        After
      </div>
    </div>
  );
}
