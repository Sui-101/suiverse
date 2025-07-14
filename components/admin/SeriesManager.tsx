'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api/client';
import { SeriesResponse } from '@/types/series';
import { Plus, Edit2, Trash2, BookOpen } from 'lucide-react';

export default function SeriesManager() {
  const [series, setSeries] = useState<SeriesResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSeries, setEditingSeries] = useState<SeriesResponse | null>(null);

  useEffect(() => {
    loadSeries();
  }, []);

  const loadSeries = async () => {
    try {
      const response = await api.series.list({ idx: 1, size: 50 });
      setSeries(response.items);
    } catch (error) {
      console.error('Failed to load series:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this series?')) return;

    try {
      await api.series.delete(id);
      setSeries(prev => prev.filter(s => s.series_id !== id));
    } catch (error) {
      console.error('Failed to delete series:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Series Management</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Series
        </button>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-800 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {series.map((s) => (
            <div
              key={s.series_id}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700"
            >
              <div className="flex items-start justify-between mb-4">
                <BookOpen className="w-8 h-8 text-blue-400" />
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingSeries(s)}
                    className="p-1 text-gray-400 hover:text-white transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(s.series_id)}
                    className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <h3 className="text-lg font-semibold text-white mb-2">{s.name}</h3>
              <p className="text-gray-400 text-sm mb-4 line-clamp-2">{s.description}</p>
              
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">
                  {s.articles.length} articles
                </span>
                <span className="text-gray-500">
                  By {s.creator.name}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {(showCreateModal || editingSeries) && (
        <SeriesModal
          series={editingSeries}
          onClose={() => {
            setShowCreateModal(false);
            setEditingSeries(null);
          }}
          onSuccess={() => {
            setShowCreateModal(false);
            setEditingSeries(null);
            loadSeries();
          }}
        />
      )}
    </div>
  );
}

function SeriesModal({ series, onClose, onSuccess }: { 
    series?: SeriesResponse | null;
    onClose: () => void;
    onSuccess: () => void;
  }) {
    const [formData, setFormData] = useState({
      name: series?.name || '',
      description: series?.description || '',
      image_url: series?.image_url || '',
    });
  
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      
      try {
        if (series) {
          await api.series.update(series.series_id, formData);
        } else {
          await api.series.create(formData);
        }
        onSuccess();
      } catch (error) {
        console.error('Failed to save series:', error);
      }
    };
  
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md">
          <h3 className="text-xl font-bold text-white mb-4">
            {series ? 'Edit Series' : 'Create Series'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* form fields */}
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                {series ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }
  