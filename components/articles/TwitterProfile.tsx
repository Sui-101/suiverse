"use client";
import { useEffect, useRef } from "react";

export default function TwitterTimeline() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.twttr) {
      window.twttr.widgets.load(ref.current);
    } else {
      const script = document.createElement("script");
      script.src = "https://platform.twitter.com/widgets.js";
      script.async = true;
      script.charset = "utf-8";
      ref.current?.appendChild(script);
    }
  }, []);

  return (
    <div ref={ref}>
      <a
        className="twitter-timeline"
        data-theme="dark"
        data-height="600"
        href="https://twitter.com/XDevelopers"
      >
        Tweets by XDevelopers
      </a>
    </div>
  );
}