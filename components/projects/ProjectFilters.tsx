'use client';

import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { CategoryResponse } from '@/types/category';

interface ProjectFiltersProps {
  categories: CategoryResponse[];
  filters: {
    search: string;
    category: string;
    tags: string[];
  };
  onChange: (filters: any) => void;
}

export default function ProjectFilters({ categories, filters, onChange }: ProjectFiltersProps) {
  const [showDropdown, setShowDropdown] = useState(false);

  const handleCategoryChange = (categoryId: string) => {
    onChange({ ...filters, category: categoryId });
    setShowDropdown(false);
  };

  const selectedCategory = categories.find(c => c.category_id.toString() === filters.category);

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-white transition-colors min-w-[200px]"
      >
        <span className="flex-1 text-left">
          {selectedCategory ? selectedCategory.name : 'All Categories'}
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
      </button>

      {showDropdown && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowDropdown(false)}
          />
          <div className="absolute top-full mt-2 w-full bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-20 max-h-64 overflow-y-auto">
            <button
              onClick={() => handleCategoryChange('')}
              className={`w-full px-4 py-2 text-left hover:bg-gray-700 transition-colors ${
                !filters.category ? 'bg-gray-700 text-blue-400' : 'text-gray-300'
              }`}
            >
              All Categories
            </button>
            {categories.map((category) => (
              <button
                key={category.category_id}
                onClick={() => handleCategoryChange(category.category_id.toString())}
                className={`w-full px-4 py-2 text-left hover:bg-gray-700 transition-colors ${
                  filters.category === category.category_id.toString()
                    ? 'bg-gray-700 text-blue-400'
                    : 'text-gray-300'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}