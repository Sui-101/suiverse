function SeriesList() {
    const [series, setSeries] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
  
    useEffect(() => {
      loadSeries();
    }, []);
  
    const loadSeries = async () => {
      try {
        const response = await api.series.list({ idx: 1, size: 10 });
        setSeries(response.items);
      } catch (error) {
        console.error('Failed to load series:', error);
      } finally {
        setLoading(false);
      }
    };
  
    if (loading) {
      return <div className="animate-pulse h-64 bg-gray-800 rounded-lg" />;
    }
  
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {series.map((s) => (
          <div
            key={s.series_id}
            className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700 hover:border-blue-500 transition-colors cursor-pointer"
          >
            <h3 className="font-semibold text-white mb-2">{s.name}</h3>
            <p className="text-sm text-gray-400 line-clamp-2">{s.description}</p>
            <div className="mt-3 text-xs text-gray-500">
              {s.articles.length} articles
            </div>
          </div>
        ))}
      </div>
    );
  }
  