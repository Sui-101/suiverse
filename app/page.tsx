"use client";

// Next.js 14 (app router) – main landing page for SuiVerse
// --------------------------------------------------------
// • Fully client-side (Canvas + three.js break on SSR)
// • Dynamic import for heavy 3D bundle => lower TTI
// • Centralised state (activeId / focusPos) shared to OceanScene & DocsSection
// • Tailwind utility classes keep layout concise
//
// Directory layout assumption:
//   app/
//     page.tsx   ← THIS FILE
//     components/
//       OceanScene.tsx
//       DocsSection.tsx

import { Suspense, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import DocsSection from "@/components/DocsSection";
import type { TopicNode } from "@/types/graph";

/**
 * <Canvas> & three.js must run in browser only – defer via next/dynamic.
 * 'ssr: false' ensures zero mismatches & avoids WebGL in Node context.
 */
const OceanCanvas = dynamic(() => import("@/components/OceanCanvasWrapper"), {
  ssr: false,
  loading: () => <div className="w-full h-screen bg-[#00273a]" />,
});

export default function Page() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeNode, setActiveNode] = useState<TopicNode | null>(null);
  const [focusPos, setFocusPos] = useState<[number, number, number] | null>(null);

  // When Docs card is open, lock body scroll
  useEffect(() => {
    document.body.style.overflow = activeId ? "hidden" : "";
  }, [activeId]);

  return (
    <main className="relative flex flex-col items-center w-full min-h-screen overflow-hidden bg-[#e0f2fe]">
      {/* 3D Underwater Universe */}
      <OceanCanvas
        focusPos={focusPos}
        setFocusPos={setFocusPos}
        setActiveId={setActiveId}
        setActiveNode={setActiveNode}
      />

      {/* ------- Hero header ------- */}
      <header className="absolute left-0 top-[6%] md:top-[2%] z-10 w-full flex flex-col items-center pointer-events-none">
        <h1 className="mb-4 text-5xl font-extrabold tracking-tight text-white pointer-events-auto select-none md:text-6xl drop-shadow-lg">
          SuiVerse
        </h1>
        <p className="max-w-xl mb-8 text-lg text-center text-gray-200 pointer-events-auto select-none md:text-2xl">
          Deepest encyclopedia for Sui blockchain.<br className="hidden md:block" />
          Instant insight. Everything visualized.
        </p>
        <div className="flex gap-4 pointer-events-auto">
          <Link href="/articles">
            <Button size="lg" className="font-semibold text-base px-6 py-2.5">
              Start&nbsp;Reading
            </Button>
          </Link>
          <Link href="https://github.com/B-Harvest/suiverse" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="lg" className="font-semibold text-base px-6 py-2.5">
              GitHub
            </Button>
          </Link>
        </div>
      </header>

      {/* ------- Docs Card (overlay) ------- */}
      {activeId && (
        <div className="fixed inset-0 z-20 flex justify-center pointer-events-none">
          <article
            className="relative pointer-events-auto w-full max-w-xl md:max-w-2xl bg-gradient-to-br from-white via-sky-100 to-sky-200 rounded-3xl border border-sky-200 shadow-[0_6px_60px_rgba(0,10,40,0.24)] flex flex-col max-h-[80vh] overflow-hidden backdrop-blur-md animate-fadeInUp text-gray-800"
            style={{ marginTop: "60vh", marginBottom: "6vh" }}
          >
            {/* Close */}
            <button
              aria-label="Close"
              className="absolute top-5 right-6 z-20 flex items-center justify-center w-10 h-10 rounded-full text-2xl text-white bg-black/40 hover:bg-sky-500/80 border border-white/10 shadow-lg backdrop-blur-md"
              onClick={() => setActiveId(null)}
            >
              ×
            </button>
            <div className="py-8 px-6 md:px-10 overflow-y-auto max-h-[70vh] scrollbar-thin">
              <DocsSection nodeId={activeId} />
            </div>
          </article>
        </div>
      )}
    </main>
  );
}
