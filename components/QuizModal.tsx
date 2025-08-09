"use client";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal/Modal";
import { Button } from "@/components/ui/button";
export interface QuizQuestion { q: string; options: string[]; answerIdx: number }
export default function QuizModal({ quiz }: { quiz?: QuizQuestion[] }) {
  const [step, setStep] = useState<number>(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  
  // Early return after hooks
  if (!quiz || !Array.isArray(quiz) || quiz.length === 0) return null;
  
  // Initialize answers array if needed
  if (answers.length !== quiz.length) {
    setAnswers(Array(quiz.length).fill(-1));
  }
  const correct = answers.filter((a, i) => a === quiz[i].answerIdx).length;
  const content = showResult ? (
    <div className="space-y-6">
      <p className="text-lg">🎉 결과: {correct} / {quiz.length} 정답</p>
      <Button onClick={() => { setStep(0); setAnswers(Array(quiz.length).fill(-1)); setShowResult(false); }}>다시 풀기</Button>
    </div>
  ) : (
    <div className="space-y-4">
      <p className="font-medium">{step + 1}. {quiz[step].q}</p>
      <div className="space-y-2">
        {quiz[step].options.map((opt, idx) => (
          <label key={idx} className="flex items-center gap-3 cursor-pointer">
            <input type="radio" className="accent-primary" checked={answers[step] === idx} onChange={() => setAnswers(a => { const n=[...a]; n[step]=idx; return n; })} />
            {opt}
          </label>
        ))}
      </div>
      <div className="flex justify-between pt-4">
        <Button variant="outline" size="sm" disabled={step===0} onClick={() => setStep(s=>s-1)}>이전</Button>
        {step === quiz.length -1 ? (
          <Button size="sm" onClick={() => setShowResult(true)} disabled={answers[step]===-1}>결과 확인</Button>
        ) : (
          <Button size="sm" onClick={() => setStep(s=>s+1)} disabled={answers[step]===-1}>다음</Button>
        )}
      </div>
    </div>
  );
  return (
    <Modal title="Quiz" trigger={<Button variant="outline" className="mt-10">퀴즈 풀기</Button>}>
      {content}
    </Modal>
  );
}
