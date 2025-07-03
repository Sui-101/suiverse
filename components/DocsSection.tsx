"use client";

import React, { useEffect, useState } from "react";
import { NodeData } from "@/types/node";
import { Quiz } from "@/types/quiz";
import QuizSection from "./Quiz/QuizSection";
import { marked } from "marked";
import { BACKEND_BASE_URL } from "@/lib/config";

interface DocsSectionProps {
  nodeId: string | null;
}

export default function DocsSection({ nodeId }: DocsSectionProps) {
  const [node, setNode] = useState<NodeData | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!nodeId) {
      setNode(null);
      setQuizzes([]);
      return;
    }
    setLoading(true);

    Promise.all([
      fetch(`${BACKEND_BASE_URL}/api/nodes/${nodeId}`).then(async (r) => {
        if (!r.ok) throw new Error("Node not found");
        return (await r.json()) as NodeData;
      }),
      fetch(`${BACKEND_BASE_URL}/api/quiz/${nodeId}`).then(async (r) => {
        if (!r.ok) return [];
        return (await r.json()) as Quiz[];
      }),
    ])
      .then(([nodeData, quizList]) => {
        setNode(nodeData);
        setQuizzes(quizList);
      })
      .finally(() => setLoading(false));
  }, [nodeId]);

  if (!nodeId)
    return (
      <div className="flex flex-col items-center justify-center w-full h-40 text-gray-400 shadow-inner bg-black/60 rounded-2xl">
        <span className="text-lg">Click a node to view details</span>
      </div>
    );
  if (loading)
    return (
      <div className="flex flex-col items-center justify-center w-full h-40 text-gray-400 shadow-inner bg-black/60 rounded-2xl animate-pulse">
        <span className="text-lg">Loading node info…</span>
      </div>
    );
  if (!node)
    return (
      <div className="flex flex-col items-center justify-center w-full h-40 text-red-500 shadow-inner bg-black/60 rounded-2xl">
        <span className="text-lg">Node information not found</span>
      </div>
    );

  return (
<section
  className="relative w-full max-w-2xl px-10 mx-auto mb-20 transition-all duration-500 border shadow-2xl rounded-3xl py-9 shadow-black/50 border-neutral-800/70 bg-white/10 dark:bg-black/60 backdrop-blur-xl animate-fadeInUp"
  style={{
    minHeight: 260
  }}
>
  <div className="flex items-center gap-6 mb-2">
    {node.logoUrl && (
      <div className="p-2 border shadow-md rounded-2xl bg-white/50 dark:bg-black/60 border-sky-200/50 dark:border-sky-700/40">
        <img
          src={node.logoUrl}
          alt={node.title}
          className="object-contain w-16 h-16"
          style={{ filter: "drop-shadow(0 2px 6px rgba(50,180,255,0.22))" }}
          loading="lazy"
          draggable={false}
        />
      </div>
    )}
    <div>
      <h2 className="mb-1 text-3xl font-extrabold tracking-tight text-white drop-shadow-md">
        {node.title}
      </h2>
      <div className="space-x-1 text-xs tracking-wide text-sky-100">
        <span>{node.createdAt}</span>
        <span>•</span>
        <span>Last updated {node.updatedAt}</span>
      </div>
    </div>
  </div>
  <article
    className="
      prose prose-lg prose-invert
      max-w-none mb-7
      text-white/90
      [&_*]:text-white/90
      [&_h1]:text-sky-200 [&_h2]:text-sky-200 [&_h3]:text-sky-300
      [&_strong]:text-white
      drop-shadow
    "
    style={{
      textShadow: "0 2px 24px rgba(39,125,254,0.15)",
    }}
    dangerouslySetInnerHTML={{ __html: marked.parse(node.description) }}
  />
  <QuizSection quizzes={quizzes} />
  {/* glowing card effect */}
  <div className="absolute inset-0 border-2 pointer-events-none rounded-3xl border-sky-400/20" 
    style={{
      boxShadow:
        "0 0 80px 0 rgba(58,186,255,0.17), 0 0 0 2px rgba(39,130,255,0.13) inset",
      zIndex: 0
    }}
  />
</section>
);
}
