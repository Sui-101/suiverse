"use client";

import { useEffect, useState } from "react";
import { ApiQuiz } from "@/types/api-quiz";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { BACKEND_BASE_URL } from "@/lib/config";

export default function QuizContainer() {
  const [quizzes, setQuizzes] = useState<ApiQuiz[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BACKEND_BASE_URL}/api/quizzes`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setQuizzes(data);
          setAnswers(new Array(data.length).fill(""));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-10 text-center">Loading...</div>;
  }

  if (quizzes.length === 0) {
    return <div className="py-10 text-center">No quizzes available.</div>;
  }

  if (showResult) {
    const correct = quizzes.filter((q, i) => answers[i] === q.answer).length;
    return (
      <div className="flex flex-col items-center gap-6">
        <h2 className="text-xl font-semibold">
          Your Score: {correct} / {quizzes.length}
        </h2>
        {correct === quizzes.length && (
          <div className="flex flex-col items-center gap-2">
            <a
              href="https://www.credly.com/badges/23280bc0-31cc-4090-97c9-eaff01067e66/public_url"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/assets/credly-badge.png"
                alt="Sui Quiz Badge"
                width={120}
                height={120}
              />
            </a>
            <p className="font-medium">Congrats! You earned a badge.</p>
          </div>
        )}
        <Button onClick={() => window.location.reload()}>Restart</Button>
      </div>
    );
  }

  const q = quizzes[step];

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-4 font-semibold">
          {step + 1}. {q.question}
        </p>
        <div className="space-y-2">
          {q.options.map((opt) => (
            <label key={opt} className="flex items-center gap-2">
              <input
                type="radio"
                className="accent-primary"
                checked={answers[step] === opt}
                onChange={() =>
                  setAnswers((a) => {
                    const n = [...a];
                    n[step] = opt;
                    return n;
                  })
                }
              />
              {opt}
            </label>
          ))}
        </div>
      </div>
      <div className="flex justify-between">
        <Button
          variant="outline"
          size="sm"
          disabled={step === 0}
          onClick={() => setStep((s) => s - 1)}
        >
          Previous
        </Button>
        <Button
          size="sm"
          onClick={() => {
            if (step === quizzes.length - 1) {
              setShowResult(true);
            } else {
              setStep((s) => s + 1);
            }
          }}
          disabled={!answers[step]}
        >
          {step === quizzes.length - 1 ? "Finish" : "Next"}
        </Button>
      </div>
    </div>
  );
}
