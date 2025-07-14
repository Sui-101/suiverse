import { ExamResponse } from '@/types/exam';
import { Clock, Users, Trophy } from 'lucide-react';
import Link from 'next/link';

export default function ExamCard({ exam }: { exam: ExamResponse }) {
  const difficulty = exam.tags.includes('advanced') ? 'Advanced' : 
                    exam.tags.includes('intermediate') ? 'Intermediate' : 'Beginner';
  
  const difficultyColor = {
    'Beginner': 'text-green-400 bg-green-900/30',
    'Intermediate': 'text-yellow-400 bg-yellow-900/30',
    'Advanced': 'text-red-400 bg-red-900/30',
  }[difficulty];

  return (
    <Link href={`/certificates/exam/${exam.exam_id}`}>
      <div className="group bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-blue-500 transition-all cursor-pointer">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors">
            {exam.title}
          </h3>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${difficultyColor}`}>
            {difficulty}
          </span>
        </div>
        
        <p className="text-gray-400 mb-6 line-clamp-2">
          {exam.description}
        </p>
        
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{exam.duration_minutes} min</span>
          </div>
          <div className="flex items-center gap-1">
            <Trophy className="w-4 h-4" />
            <span>{exam.passing_score}% to pass</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{exam.quizzes.length} questions</span>
          </div>
        </div>
        
        <div className="mt-6 flex items-center justify-between">
          <div className="flex -space-x-2">
            {exam.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-700 rounded-full text-xs text-gray-300 border border-gray-600"
              >
                {tag}
              </span>
            ))}
          </div>
          
          <span className="text-blue-400 group-hover:text-blue-300 text-sm font-medium">
            Start Exam →
          </span>
        </div>
      </div>
    </Link>
  );
}