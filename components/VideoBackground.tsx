"use client";

import { useEffect, useRef } from "react";

export default function VideoBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      // Some browsers block autoplay even when muted.
      // Attempt to play programmatically to ensure playback.
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
  }, []);

  return (
    <video
      ref={videoRef}
      className="fixed inset-0 -z-10 w-full h-full object-cover pointer-events-none"
      src="/background.mp4"
      autoPlay
      muted
      loop
      playsInline
    />
  );
}