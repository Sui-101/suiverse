'use client';

import { clearAllAuthData } from '@/src/presentation/utils/clearAuth';
import { useState } from 'react';

export function ClearSessionButton() {
  const [isClearing, setIsClearing] = useState(false);
  
  const handleClearSession = async () => {
    setIsClearing(true);
    console.log('Manual session clear requested');
    
    try {
      await clearAllAuthData();
    } catch (error) {
      console.error('Error clearing session:', error);
    } finally {
      setIsClearing(false);
    }
  };
  
  return (
    <button
      onClick={handleClearSession}
      disabled={isClearing}
      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
    >
      {isClearing ? 'Clearing...' : 'Clear All Sessions'}
    </button>
  );
}