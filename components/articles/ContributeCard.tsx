function ContributeCard({ onSuggest }: { onSuggest: () => void }) {
    return (
      <div className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 backdrop-blur-sm rounded-lg p-4 border border-blue-700/50">
        <h3 className="font-semibold text-white mb-3">Contribute to SuiVerse</h3>
        <p className="text-sm text-gray-300 mb-4">
          Share your knowledge with the community by suggesting quality articles.
        </p>
        <button
          onClick={onSuggest}
          className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors text-sm font-medium"
        >
          Suggest Article
        </button>
      </div>
    );
  }