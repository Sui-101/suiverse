'use client';

import { CheckCircle, XCircle, Award, Download } from 'lucide-react';

interface ExamResultsProps {
  results: {
    score: number;
    totalQuestions: number;
    passed: boolean;
    percentage: number;
    certificate?: {
      id: string;
      serial: string;
      downloadUrl?: string;
    };
  };
  onRetake?: () => void;
}

export default function ExamResults({ results, onRetake }: ExamResultsProps) {
  const { score, totalQuestions, passed, percentage, certificate } = results;

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
      <div className="text-center mb-8">
        <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
          passed ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
        }`}>
          {passed ? <CheckCircle size={40} /> : <XCircle size={40} />}
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-2">
          {passed ? 'Congratulations!' : 'Exam Not Passed'}
        </h2>
        
        <p className="text-gray-300">
          {passed 
            ? 'You have successfully completed the exam.' 
            : 'Keep studying and try again when you\'re ready.'
          }
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white/5 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-white">{score}</div>
          <div className="text-sm text-gray-400">Correct Answers</div>
        </div>
        
        <div className="bg-white/5 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-white">{totalQuestions}</div>
          <div className="text-sm text-gray-400">Total Questions</div>
        </div>
        
        <div className="bg-white/5 rounded-lg p-4 text-center">
          <div className={`text-2xl font-bold ${passed ? 'text-green-400' : 'text-red-400'}`}>
            {percentage}%
          </div>
          <div className="text-sm text-gray-400">Score</div>
        </div>
      </div>

      {certificate && (
        <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg p-6 mb-6 border border-yellow-500/30">
          <div className="flex items-center mb-4">
            <Award className="text-yellow-400 mr-3" size={24} />
            <h3 className="text-lg font-semibold text-white">Certificate Earned!</h3>
          </div>
          
          <p className="text-gray-300 mb-4">
            Certificate Serial: <span className="font-mono text-white">{certificate.serial}</span>
          </p>
          
          {certificate.downloadUrl && (
            <button
              onClick={() => window.open(certificate.downloadUrl, '_blank')}
              className="inline-flex items-center px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-black rounded-lg font-medium transition-colors"
            >
              <Download size={16} className="mr-2" />
              Download Certificate
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        {!passed && onRetake && (
          <button
            onClick={onRetake}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
          >
            Retake Exam
          </button>
        )}
        
        <button
          onClick={() => window.location.href = '/certificates'}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors border border-white/20"
        >
          View All Certificates
        </button>
      </div>
    </div>
  );
}