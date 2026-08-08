"use client";

import { useEffect, useRef, useState } from "react";

/**
 * BoomerangVideoBg — Captures video frames to canvas and plays them in reverse (boomerang)
 * Features:
 * - Plays video once, capturing each frame
 * - Switches to canvas playback (30fps ping-pong)
 * - Scales capture to max 960px width
 */
export function BoomerangVideoBg() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const framesRef = useRef([]);
  const [showCanvas, setShowCanvas] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const frameIndexRef = useRef(0);
  const directionRef = useRef(1); // 1 = forward, -1 = reverse
  const animationIdRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const maxCaptureWidth = 960;
    let capturedTimes = new Set();
    let isCapturing = false;

    // Start capturing frames when video plays
    const handlePlay = () => {
      isCapturing = true;
      capturedTimes.clear();
      framesRef.current = [];

      const captureFrame = () => {
        if (!isCapturing || video.ended) return;

        const currentTime = video.currentTime;
        const timeKey = currentTime.toFixed(3); // Deduplicate by time

        if (!capturedTimes.has(timeKey)) {
          capturedTimes.add(timeKey);

          // Calculate scaled dimensions
          const videoWidth = video.videoWidth;
          const videoHeight = video.videoHeight;
          const scale = Math.min(1, maxCaptureWidth / videoWidth);
          const captureWidth = Math.round(videoWidth * scale);
          const captureHeight = Math.round(videoHeight * scale);

          // Create offscreen canvas
          const offCanvas = new OffscreenCanvas(captureWidth, captureHeight);
          const ctx = offCanvas.getContext("2d");
          ctx.drawImage(video, 0, 0, captureWidth, captureHeight);

          // Convert to bitmap
          offCanvas.convertToBlob().then((blob) => {
            createImageBitmap(blob).then((bitmap) => {
              framesRef.current.push(bitmap);
            });
          });
        }

        // Use requestVideoFrameCallback if available, else requestAnimationFrame
        if (video.requestVideoFrameCallback) {
          video.requestVideoFrameCallback(captureFrame);
        } else {
          requestAnimationFrame(captureFrame);
        }
      };

      if (video.requestVideoFrameCallback) {
        video.requestVideoFrameCallback(captureFrame);
      } else {
        captureFrame();
      }
    };

    // When video ends, switch to canvas playback
    const handleEnded = () => {
      isCapturing = false;

      // Wait for all frames to be ready, then switch
      const checkFramesReady = () => {
        if (framesRef.current.length > 10) {
          // Arbitrary threshold
          setShowVideo(false);
          setShowCanvas(true);
          playCanvasBoomerang();
        } else {
          requestAnimationFrame(checkFramesReady);
        }
      };

      checkFramesReady();
    };

    const playCanvasBoomerang = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx || framesRef.current.length === 0) return;

      const frames = framesRef.current;
      const frameDuration = 1000 / 30; // 30fps

      const render = () => {
        const frame = frames[frameIndexRef.current];
        if (frame) {
          canvas.width = frame.width;
          canvas.height = frame.height;
          ctx.drawImage(frame, 0, 0);
        }

        // Advance frame index
        frameIndexRef.current += directionRef.current;

        // Boomerang logic
        if (frameIndexRef.current >= frames.length - 1) {
          directionRef.current = -1;
        } else if (frameIndexRef.current <= 0) {
          directionRef.current = 1;
        }

        animationIdRef.current = setTimeout(render, frameDuration);
      };

      render();
    };

    video.addEventListener("play", handlePlay);
    video.addEventListener("ended", handleEnded);

    // Start playback
    video.play().catch(() => {
      // Autoplay may fail in some browsers
      console.warn("Video autoplay failed");
    });

    return () => {
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("ended", handleEnded);
      if (animationIdRef.current) {
        clearTimeout(animationIdRef.current);
      }
    };
  }, []);

  return (
    <div className="absolute inset-0 z-0 scale-[1.15] origin-top overflow-hidden">
      {/* Live video (hidden once canvas is ready) */}
      {showVideo && (
        <video
          ref={videoRef}
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260715_090628_7052d8a6-a094-4341-a4a2-ad58493a67a9.mp4"
          muted
          playsInline
          preload="auto"
          crossOrigin="anonymous"
          className="w-full h-full object-cover object-top"
        />
      )}

      {/* Canvas boomerang playback */}
      {showCanvas && (
        <canvas
          ref={canvasRef}
          className="w-full h-full object-cover object-top"
        />
      )}
    </div>
  );
}
