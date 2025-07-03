"use client";

import React, { useState } from "react";
import { Quiz } from "@/types/quiz";

interface QuizSectionProps {
  quizzes: Quiz[];
}

export default function QuizSection({ quizzes }: QuizSectionProps) {
  const [selected, setSelected] = useState<Record<string, number | null>>({});
  const [showResult, setShowResult] = useState<boolean>(false);

  if (!quizzes || quizzes.length === 0) return null;

  return (
    <section className="mt-8 border-t pt-4">
      <h3 className="font-bold text-lg mb-2">Quiz</h3>
      {quizzes.map((q) => (
        <div key={q.id} className="mb-4">
          <div className="font-medium mb-1">{q.question}</div>
          {q.options.map((opt, idx) => (
            <div key={idx}>
              <label>
                <input
                  type="radio"
                  name={q.id}
                  checked={selected[q.id] === idx}
                  onChange={() => setSelected((prev) => ({ ...prev, [q.id]: idx }))}
                  disabled={showResult}
                />{" "}
                {opt}
              </label>
            </div>
          ))}
          {showResult && (
            <div className={selected[q.id] === q.answer ? "text-green-700" : "text-red-700"}>
              {selected[q.id] === q.answer
                ? "Correct!"
                : `Wrong. The answer: ${q.options[q.answer]}`}
            </div>
          )}
        </div>
      ))}
      <button
        className="px-4 py-2 bg-blue-500 text-white rounded"
        onClick={() => setShowResult(true)}
        disabled={showResult}
      >
        Submit
      </button>
    </section>
  );
}
