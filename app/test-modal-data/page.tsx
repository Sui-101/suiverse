'use client';

import { mockExams } from '@/app/api/mock/data/examData';

export default function TestModalData() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Mock Exams Data Test</h1>
      <div className="space-y-4">
        {mockExams.slice(0, 3).map(exam => (
          <div key={exam.id} className="p-4 border rounded">
            <h2 className="font-bold">{exam.title}</h2>
            <p>ID: {exam.id}</p>
            <p>Duration: {exam.duration} seconds ({Math.floor((exam.duration || 0) / 60)} minutes)</p>
            <p>Pass Score: {exam.pass_score}%</p>
            <p>Questions Array: {exam.questions ? `${exam.questions.length} questions` : 'No questions array'}</p>
            <p>Questions?.length || 0: {exam.questions?.length || 0}</p>
          </div>
        ))}
      </div>
    </div>
  );
}