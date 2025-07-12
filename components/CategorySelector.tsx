'use client';

import { useState, useRef, useEffect } from 'react';
import { Tag, X, Loader2 } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';

export interface CategorySelectorProps {
  /**
   * Whether the parent dialog / sheet is open. When it closes we stop polling.
   */
  open: boolean;
  /**
   * Currently selected categories. Shape is identical to what the backend expects.
   */
  value: { category_id: string }[];
  /**
   * Callback fired whenever the selection changes.
   */
  onChange: (cats: { category_id: string }[]) => void;
  /**
   * Maximum number of categories that can be selected. Default: 5.
   */
  max?: number;
}

// Extracted from ArticleRegistrationForm to make the parent dramatically slimmer.
// All dropdown‑handling, filtering and validation now lives here.
export default function CategorySelector({
  open,
  value,
  onChange,
  max = 5
}: CategorySelectorProps) {
  const { categories: availableCategories, loading } = useCategories(open);
  const [input, setInput] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // --- Close dropdown on outside click ---
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  // --- Add / Remove helpers ---
  const add = (id: string) => {
    if (value.some(c => c.category_id === id) || value.length >= max) return;
    onChange([...value, { category_id: id }]);
    setInput('');
    setShowDropdown(false);
  };

  const remove = (id: string) => {
    onChange(value.filter(c => c.category_id !== id));
  };

  const filtered = availableCategories.filter(
    c =>
      c.category_id.toLowerCase().includes(input.toLowerCase()) &&
      !value.some(sel => sel.category_id === c.category_id)
  );

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        Categories <span className="text-red-500">*</span>{' '}
        <span className="text-gray-500 ml-1">(up to {max})</span>
      </label>
      <div className="relative" ref={dropdownRef}>
        {/* Pill list + input */}
        <div className="rounded-xl border border-gray-300 bg-white p-3 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
          <div className="flex flex-wrap items-center gap-2">
            {value.map(cat => (
              <span
                key={cat.category_id}
                className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 animate-scale-in"
              >
                <Tag className="h-3 w-3" />
                {cat.category_id}
                <button
                  type="button"
                  onClick={() => remove(cat.category_id)}
                  className="ml-1 rounded-full p-0.5 hover:bg-blue-200 focus:outline-none transition-colors"
                  aria-label={`Remove ${cat.category_id}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {value.length < max && (
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onFocus={() => setShowDropdown(true)}
                placeholder={value.length === 0 ? 'Add categories...' : 'Add more...'}
                className="min-w-[120px] flex-1 border-0 bg-transparent p-0 text-sm placeholder-gray-400 focus:outline-none"
              />
            )}
          </div>
        </div>

        {/* Dropdown */}
        {showDropdown && value.length < max && (
          <div className="absolute z-10 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-lg">
            {loading ? (
              <div className="p-3 text-center">
                <Loader2 className="h-4 w-4 animate-spin mx-auto" />
              </div>
            ) : filtered.length > 0 ? (
              <div className="max-h-48 overflow-y-auto">
                {filtered.map(c => (
                  <button
                    key={c.category_id}
                    type="button"
                    onClick={() => add(c.category_id)}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 first:rounded-t-xl last:rounded-b-xl transition-colors"
                  >
                    {c.category_id}
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-3 text-sm text-gray-500 text-center">
                {input ? 'No categories found' : 'Start typing to search'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
