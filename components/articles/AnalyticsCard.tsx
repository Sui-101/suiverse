function AnalyticsCard() {
    const [stats, setStats] = useState<any>(null);
  
    useEffect(() => {
      api.article.stats().then(setStats).catch(console.error);
    }, []);
  
    return (
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
        <h3 className="font-semibold text-white mb-3">Analytics</h3>
        {stats ? (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Total Articles</span>
              <span className="text-white font-medium">{stats.total_articles}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">This Week</span>
              <span className="text-green-400 font-medium">+{stats.articles_last_7_days}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Total Likes</span>
              <span className="text-pink-400 font-medium">{stats.total_likes}</span>
            </div>
          </div>
        ) : (
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-gray-700 rounded" />
            <div className="h-4 bg-gray-700 rounded" />
            <div className="h-4 bg-gray-700 rounded" />
          </div>
        )}
      </div>
    );
  }
  