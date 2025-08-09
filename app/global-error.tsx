'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Ignore Chrome extension errors
  if (error.message?.includes('Could not establish connection') ||
      error.message?.includes('Unchecked runtime.lastError') ||
      error.message?.includes('Receiving end does not exist')) {
    // Try to recover automatically
    reset();
    return null;
  }

  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center p-4 bg-gray-900">
          <div className="max-w-md w-full bg-gray-800 rounded-lg p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-2">
              Something went wrong!
            </h2>
            <p className="text-gray-400 mb-6">
              {error.message || 'An unexpected error occurred'}
            </p>
            <button
              onClick={() => reset()}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}