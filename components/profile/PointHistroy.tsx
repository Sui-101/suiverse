'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Award } from 'lucide-react';
import { pointsApi } from '@/src/infrastructure/api';

export default function PointHistory() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await pointsApi.v1PointsHistoryGet({
        page: 1,
        perPage: 50
      });
      
      // Map the API response to match the component's expected format
      const historyData = response.data?.data?.map((item: any) => ({
        point_log_id: item.id,
        points: item.points,
        reason: item.description || item.type,
        created_at: new Date(item.created_at).getTime() / 1000,
      })) || [];
      
      setHistory(historyData);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load point history:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-gray-800 rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {history.map((item) => (
        <div
          key={item.point_log_id}
          className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700 flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              item.points > 0 ? 'bg-green-900/30' : 'bg-red-900/30'
            }`}>
              {item.points > 0 ? (
                <TrendingUp className="w-5 h-5 text-green-400" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-400" />
              )}
            </div>
            
            <div>
              <p className="text-white font-medium">{item.reason}</p>
              <p className="text-sm text-gray-400">
                {new Date(item.created_at * 1000).toLocaleDateString()}
              </p>
            </div>
          </div>
          
          <div className={`text-lg font-bold ${
            item.points > 0 ? 'text-green-400' : 'text-red-400'
          }`}>
            {item.points > 0 ? '+' : ''}{item.points}
          </div>
        </div>
      ))}
      
      {history.length === 0 && (
        <div className="text-center py-8">
          <Award className="w-12 h-12 mx-auto text-gray-600 mb-4" />
          <p className="text-gray-400">No point history yet</p>
        </div>
      )}
    </div>
  );
}