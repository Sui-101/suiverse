'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Modal } from '@/components/ui/modal';
import { 
  Settings,
  Plus,
  Edit2,
  Trash2,
  X,
  AlertCircle,
  Search,
  RefreshCw,
  Folder,
  FileText,
  Tag,
  Power
} from 'lucide-react';
import { categoriesApi } from '@/src/infrastructure/api/client';
import { useToast } from '@/src/presentation/contexts/ToastContext';
import { 
  DtoCategoryResponse, 
  DtoCreateCategoryRequest,
  DtoUpdateCategoryRequest,
  ModelsCategoryType
} from '@/src/infrastructure/api/generated/models';

type CategoryType = 'article' | 'project' | 'quiz';

export default function CategoryManager() {
  const [categories, setCategories] = useState<DtoCategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<CategoryType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<DtoCategoryResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { showSuccess, showError, showInfo } = useToast();
  
  const [newCategory, setNewCategory] = useState<DtoCreateCategoryRequest>({
    name: '',
    description: '',
    type: ModelsCategoryType.CategoryTypeArticle,
    icon: '',
    color: '#3B82F6',
    parent_id: undefined,
    sort_order: 0,
    weight: 0
  });

  useEffect(() => {
    fetchCategories();
  }, [currentPage, filterType, statusFilter]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      
      if (statusFilter === 'all') {
        // Fetch both active and inactive categories
        const [activeResponse, inactiveResponse] = await Promise.all([
          categoriesApi.v1CategoriesGet({
            idx: 1,
            size: 100,
            isActive: true,
          }),
          categoriesApi.v1CategoriesGet({
            idx: 1,
            size: 100,
            isActive: false,
          })
        ]);
        
        const activeCategories = activeResponse.data?.data || [];
        const inactiveCategories = inactiveResponse.data?.data || [];
        const allCategories = [...activeCategories, ...inactiveCategories];
        
        // Sort by name
        allCategories.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        
        // Handle pagination manually
        const start = (currentPage - 1) * 20;
        const paginatedCategories = allCategories.slice(start, start + 20);
        
        setCategories(paginatedCategories);
        setTotalPages(Math.ceil(allCategories.length / 20));
      } else {
        // Fetch only active or inactive
        const params: any = {
          idx: currentPage,
          size: 20,
          isActive: statusFilter === 'active'
        };
        
        const response = await categoriesApi.v1CategoriesGet(params);
        
        if (response.data?.data) {
          setCategories(response.data.data);
          const total = response.data.meta?.total || 0;
          setTotalPages(Math.ceil(total / 20));
        }
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async () => {
    try {
      await categoriesApi.v1CategoriesPost({
        request: newCategory
      });
      
      setShowAddModal(false);
      fetchCategories();
      showSuccess('Category created successfully');
      
      // Reset form
      setNewCategory({
        name: '',
        description: '',
        type: ModelsCategoryType.CategoryTypeArticle,
        icon: '',
        color: '#3B82F6',
        parent_id: undefined,
        sort_order: 0,
        weight: 0
      });
    } catch (error) {
      console.error('Failed to create category:', error);
      showError('Failed to create category');
    }
  };

  const handleUpdateCategory = async () => {
    if (!editingCategory) return;
    
    try {
      // Remove is_active from the update request
      const { is_active, ...updateData } = editingCategory;
      
      await categoriesApi.v1CategoriesIdPut({
        id: editingCategory.id!,
        request: updateData as any
      });
      
      setShowEditModal(false);
      fetchCategories();
      showSuccess('Category updated successfully');
    } catch (error) {
      console.error('Failed to update category:', error);
      showError('Failed to update category');
    }
  };

  const handleDeleteCategory = async (categoryId: number) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    
    try {
      await categoriesApi.v1CategoriesIdDelete({ id: categoryId });
      fetchCategories();
      showSuccess('Category deleted successfully');
    } catch (error) {
      console.error('Failed to delete category:', error);
      showError('Failed to delete category');
    }
  };

  const filteredCategories = categories.filter(category => {
    const matchesSearch = searchTerm === '' || 
      category.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || category.type === filterType;
    
    return matchesSearch && matchesType;
  });

  const getCategoryIcon = (type?: string) => {
    switch (type) {
      case 'article':
        return <FileText className="w-5 h-5" />;
      case 'project':
        return <Folder className="w-5 h-5" />;
      default:
        return <Tag className="w-5 h-5" />;
    }
  };

  const handleToggleActive = async (category: DtoCategoryResponse) => {
    if (!category.id) return;
    
    // Confirm deactivation
    if (category.is_active) {
      const confirmed = confirm(
        `Are you sure you want to deactivate "${category.name}"?\n\n` +
        `This will make the category unavailable for new articles/projects.`
      );
      if (!confirmed) return;
    }
    
    try {
      if (category.is_active) {
        // Deactivate the category
        await categoriesApi.v1CategoriesIdDeactivatePatch({ id: category.id });
        showSuccess('Category deactivated successfully');
      } else {
        // Activate the category
        await categoriesApi.v1CategoriesIdActivatePatch({ id: category.id });
        showSuccess('Category activated successfully');
      }
      await fetchCategories();
    } catch (error: any) {
      console.error('Error toggling category status:', error);
      const errorMessage = error.response?.data?.error?.message || 
                          `Failed to ${category.is_active ? 'deactivate' : 'activate'} category`;
      showError(errorMessage);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Category Management</h2>
          <p className="text-gray-400 mt-1">
            Manage categories for articles and projects
            {statusFilter !== 'all' && (
              <span className="ml-2">
                (Showing {statusFilter === 'active' ? 'active' : 'inactive'} categories)
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchCategories}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-4">
        {/* Status Filter Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => {
              setStatusFilter('all');
              setCurrentPage(1);
            }}
            className={`px-4 py-2 rounded-lg transition-colors ${
              statusFilter === 'all'
                ? 'bg-cyan-500 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            All Categories
          </button>
          <button
            onClick={() => {
              setStatusFilter('active');
              setCurrentPage(1);
            }}
            className={`px-4 py-2 rounded-lg transition-colors ${
              statusFilter === 'active'
                ? 'bg-green-500 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              Active Only
            </div>
          </button>
          <button
            onClick={() => {
              setStatusFilter('inactive');
              setCurrentPage(1);
            }}
            className={`px-4 py-2 rounded-lg transition-colors ${
              statusFilter === 'inactive'
                ? 'bg-red-500 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-red-400 rounded-full" />
              Inactive Only
            </div>
          </button>
        </div>
        
        {/* Search and Type Filter */}
        <div className="bg-gray-800/50 rounded-lg p-4 flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
          
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Types</option>
            <option value="article">Article</option>
            <option value="project">Project</option>
            <option value="quiz">Quiz</option>
          </select>
        </div>
      </div>

      {/* Categories Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((category) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-800/50 rounded-lg p-6 border border-gray-700/50 hover:border-cyan-500/50 transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: category.color || '#3B82F6' }}
                  >
                    {category.icon ? (
                      <span className="text-white text-xl">{category.icon}</span>
                    ) : (
                      getCategoryIcon(category.type)
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {category.name}
                    </h3>
                    <span className="text-sm text-gray-400 capitalize">
                      {category.type} Category
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingCategory(category);
                      setShowEditModal(true);
                    }}
                    className="p-1 text-cyan-400 hover:text-cyan-300"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(category.id!)}
                    className="p-1 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleToggleActive(category)}
                    className={`p-2 rounded-lg transition-colors group ${
                      category.is_active 
                        ? 'hover:bg-orange-500/20' 
                        : 'hover:bg-green-500/20'
                    }`}
                    title={category.is_active ? 'Deactivate' : 'Activate'}
                  >
                    <Power className={`w-4 h-4 text-gray-400 ${
                      category.is_active 
                        ? 'group-hover:text-orange-500' 
                        : 'group-hover:text-green-500'
                    }`} />
                  </button>
                </div>
              </div>

              {category.description && (
                <p className="text-sm text-gray-300 mb-4">
                  {category.description}
                </p>
              )}

              <div className="flex items-center justify-between">
                <span className={`px-3 py-1 text-sm rounded border ${
                  category.is_active 
                    ? 'bg-green-900/50 border-green-600 text-green-300'
                    : 'bg-gray-700 border-gray-600 text-gray-300'
                }`}>
                  {category.is_active ? 'Active' : 'Inactive'}
                </span>
                
                <div className="text-sm text-gray-400">
                  0 items
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-400">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-gray-700 text-white rounded disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 bg-gray-700 text-white rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add Modal */}
      <Modal 
        isOpen={showAddModal} 
        onClose={() => {
          setShowAddModal(false);
          // Reset form when closing
          setNewCategory({
            name: '',
            description: '',
            type: ModelsCategoryType.CategoryTypeArticle,
            icon: '',
            color: '#3B82F6',
            parent_id: undefined,
            sort_order: 0,
            weight: 0
          });
        }}
        className="max-w-lg w-full max-h-[90vh] overflow-y-auto"
      >
        <h3 className="text-xl font-bold text-white mb-4">
          Create New Category
        </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="e.g., Tutorials"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Description
                </label>
                <textarea
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="Brief description of this category..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Type *
                </label>
                <select
                  value={newCategory.type}
                  onChange={(e) => setNewCategory({ ...newCategory, type: e.target.value as ModelsCategoryType })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                >
                  <option value={ModelsCategoryType.CategoryTypeArticle}>Article</option>
                  <option value={ModelsCategoryType.CategoryTypeProject}>Project</option>
                  <option value={ModelsCategoryType.CategoryTypeQuiz}>Quiz</option>
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Icon (emoji)
                  </label>
                  <input
                    type="text"
                    value={newCategory.icon}
                    onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="📚"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Color
                  </label>
                  <input
                    type="color"
                    value={newCategory.color}
                    onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
                    className="w-full h-10 bg-gray-700 border border-gray-600 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Parent Category
                </label>
                <select
                  value={newCategory.parent_id || ''}
                  onChange={(e) => setNewCategory({ ...newCategory, parent_id: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">None (Top Level)</option>
                  {categories
                    .filter(cat => cat.type === newCategory.type)
                    .map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={newCategory.sort_order || 0}
                    onChange={(e) => setNewCategory({ ...newCategory, sort_order: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="0"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Weight
                  </label>
                  <input
                    type="number"
                    value={newCategory.weight || 0}
                    onChange={(e) => setNewCategory({ ...newCategory, weight: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="0"
                  />
                </div>
              </div>
              
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCategory}
                className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500"
              >
                Create Category
              </button>
            </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal && !!editingCategory}
        onClose={() => {
          setShowEditModal(false);
          setEditingCategory(null);
        }}
        className="max-w-lg w-full max-h-[90vh] overflow-y-auto"
      >
        {editingCategory && (
          <>
            <h3 className="text-xl font-bold text-white mb-4">
              Edit Category
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  value={editingCategory.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Description
                </label>
                <textarea
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Type *
                </label>
                <select
                  value={editingCategory.type || ModelsCategoryType.CategoryTypeArticle}
                  onChange={(e) => setEditingCategory({ ...editingCategory, type: e.target.value as ModelsCategoryType })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                >
                  <option value={ModelsCategoryType.CategoryTypeArticle}>Article</option>
                  <option value={ModelsCategoryType.CategoryTypeProject}>Project</option>
                  <option value={ModelsCategoryType.CategoryTypeQuiz}>Quiz</option>
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Icon (emoji)
                  </label>
                  <input
                    type="text"
                    value={editingCategory.icon || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, icon: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Color
                  </label>
                  <input
                    type="color"
                    value={editingCategory.color || '#3B82F6'}
                    onChange={(e) => setEditingCategory({ ...editingCategory, color: e.target.value })}
                    className="w-full h-10 bg-gray-700 border border-gray-600 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Parent Category
                </label>
                <select
                  value={editingCategory.parent_id || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, parent_id: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">None (Top Level)</option>
                  {categories
                    .filter(cat => cat.id !== editingCategory.id && cat.type === editingCategory.type)
                    .map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={editingCategory.sort_order || 0}
                    onChange={(e) => setEditingCategory({ ...editingCategory, sort_order: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="0"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Weight
                  </label>
                  <input
                    type="number"
                    value={editingCategory.weight || 0}
                    onChange={(e) => setEditingCategory({ ...editingCategory, weight: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="0"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Status
                </label>
                <div className="flex items-center space-x-2 p-3 bg-gray-700 rounded-lg">
                  <div className={`w-3 h-3 rounded-full ${
                    editingCategory.is_active ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <span className="text-gray-300">
                    {editingCategory.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <span className="text-sm text-gray-500 ml-2">
                    (Use the power button to change status)
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateCategory}
                className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500"
              >
                Save Changes
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}