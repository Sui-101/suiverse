'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '@/src/presentation/contexts/ToastContext';
import { 
  Award,
  Plus,
  Edit3,
  Trash2,
  Search,
  Calendar,
  Users,
  RefreshCw,
  Star,
  TrendingUp,
  CheckCircle,
  XCircle,
  BadgeCheck,
  Upload,
  Image
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { certificationsApi, categoriesApi, imagesApi } from '@/src/infrastructure/api/client';
import { 
  DtoCertificationResponse, 
  DtoCertificationRequest, 
  DtoCertificationRequestLevelEnum,
  DtoCertificationUpdateRequest,
  DtoCertificationUpdateRequestLevelEnum,
  DtoCategoryResponse,
  DtoImageCreateRequestContentTypeEnum,
  ModelsCategoryType
} from '@/src/infrastructure/api/generated/models';

type CertificationLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export default function CertificationManager() {
  const [certifications, setCertifications] = useState<DtoCertificationResponse[]>([]);
  const [categories, setCategories] = useState<DtoCategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState<CertificationLevel | 'all'>('all');
  const [filterActive, setFilterActive] = useState<boolean | 'all'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCert, setSelectedCert] = useState<DtoCertificationResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showSuccess, showError } = useToast();
  
  const [newCert, setNewCert] = useState<DtoCertificationRequest>({
    name: '',
    description: '',
    category: '',
    level: DtoCertificationRequestLevelEnum.Beginner,
    validity_duration: 365,
    passing_score: 70,
    max_score: 100,
    image_id: undefined
  });

  useEffect(() => {
    fetchCertifications();
    fetchCategories();
  }, [currentPage, filterLevel, filterActive]);

  const fetchCertifications = async () => {
    try {
      setLoading(true);
      const response = await certificationsApi.v1CertificationsGet({
        idx: currentPage,
        size: 20,
      });
      
      if (response.data?.data) {
        setCertifications(response.data.data);
        const total = response.data.meta?.total || 0;
        setTotalPages(Math.ceil(total / 20));
      }
    } catch (error: any) {
      console.error('Failed to fetch certifications:', error);
      
      if (error.response?.status === 401) {
        showError('Your session has expired. Please login again.');
        window.location.href = '/login';
      } else if (error.response?.status === 403) {
        showError('You do not have permission to view certifications.');
      } else {
        showError('Failed to fetch certifications');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesApi.v1CategoriesGet({
        idx: 1,
        size: 100,
        isActive: true
      });
      
      if (response.data?.data) {
        const quizCategories = response.data.data.filter(
          category => category.type === ModelsCategoryType.CategoryTypeQuiz
        );
        setCategories(quizCategories);
      }
    } catch (error: any) {
      console.error('Failed to fetch categories:', error);
      
      if (error.response?.status === 401) {
        showError('Your session has expired. Please login again.');
        window.location.href = '/login';
      } else if (error.response?.status === 403) {
        showError('You do not have permission to view categories.');
      }
    }
  };

  const handleImageUpload = async (file: File): Promise<number | undefined> => {
    try {
      setUploadingImage(true);
      
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        showError('Invalid file type. Please upload JPEG, PNG, GIF, or WebP.');
        return undefined;
      }
      
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        showError('File size must be less than 10MB.');
        return undefined;
      }
      
      const uploadResponse = await imagesApi.v1ImagesUploadPost({
        request: {
          file_name: file.name,
          file_size: file.size,
          content_type: file.type as DtoImageCreateRequestContentTypeEnum,
          purpose: 'general'
        }
      });
      
      if (!uploadResponse.data?.data?.upload_url || !uploadResponse.data?.data?.id) {
        throw new Error('Failed to get upload URL');
      }
      
      const { upload_url, id } = uploadResponse.data.data;
      
      const uploadResult = await fetch(upload_url, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        }
      });
      
      if (!uploadResult.ok) {
        throw new Error('Failed to upload image to S3');
      }
      
      await imagesApi.v1ImagesIdConfirmPost({ id: id });
      
      showSuccess('Image uploaded successfully');
      return id;
      
    } catch (error: any) {
      console.error('Failed to upload image:', error);
      
      if (error.response?.status === 401) {
        showError('Your session has expired. Please login again.');
        window.location.href = '/login';
      } else if (error.response?.status === 403) {
        showError('You do not have permission to upload images.');
      } else {
        showError('Failed to upload image');
      }
      return undefined;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    
    const imageId = await handleImageUpload(file);
    if (imageId) {
      setNewCert(prev => ({ ...prev, image_id: imageId }));
    }
  };

  const handleCreateCertification = async () => {
    try {
      await certificationsApi.v1CertificationsPost({
        request: newCert
      });
      
      setShowCreateModal(false);
      fetchCertifications();
      showSuccess('Certification created successfully');
      
      setNewCert({
        name: '',
        description: '',
        category: '',
        level: DtoCertificationRequestLevelEnum.Beginner,
        validity_duration: 365,
        passing_score: 70,
        max_score: 100,
        image_id: undefined
      });
      setImagePreview(null);
    } catch (error: any) {
      console.error('Failed to create certification:', error);
      
      if (error.response?.status === 401) {
        showError('Your session has expired. Please login again.');
        window.location.href = '/login';
      } else if (error.response?.status === 403) {
        showError('You do not have permission to create certifications.');
      } else if (error.response?.data?.error?.message) {
        const errorMessages = error.response.data.error.message.split('\n');
        errorMessages.forEach((msg: string) => {
          showError(msg);
        });
      } else {
        showError('Failed to create certification');
      }
    }
  };

  const handleUpdateCertification = async () => {
    if (!selectedCert) return;
    
    try {
      const updateRequest: DtoCertificationUpdateRequest = {
        name: selectedCert.name,
        description: selectedCert.description,
        category: selectedCert.category,
        level: selectedCert.level as DtoCertificationUpdateRequestLevelEnum,
        validity_duration: selectedCert.validity_duration,
        passing_score: selectedCert.passing_score,
        max_score: selectedCert.max_score,
        image_id: selectedCert.image?.id,
        is_active: selectedCert.is_active
      };
      
      await certificationsApi.v1CertificationsIdPut({
        id: selectedCert.id!,
        request: updateRequest
      });
      
      setShowEditModal(false);
      fetchCertifications();
      showSuccess('Certification updated successfully');
    } catch (error: any) {
      console.error('Failed to update certification:', error);
      
      if (error.response?.status === 401) {
        showError('Your session has expired. Please login again.');
        window.location.href = '/login';
      } else if (error.response?.status === 403) {
        showError('You do not have permission to update certifications.');
      } else if (error.response?.data?.error?.message) {
        const errorMessages = error.response.data.error.message.split('\n');
        errorMessages.forEach((msg: string) => {
          showError(msg);
        });
      } else {
        showError('Failed to update certification');
      }
    }
  };

  const handleDeleteCertification = async (certId: number) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this certification?');
    if (!confirmDelete) return;
    
    try {
      await certificationsApi.v1CertificationsIdDelete({ id: certId });
      fetchCertifications();
      showSuccess('Certification deleted successfully');
    } catch (error: any) {
      console.error('Failed to delete certification:', error);
      
      if (error.response?.status === 401) {
        showError('Your session has expired. Please login again.');
        window.location.href = '/login';
      } else if (error.response?.status === 403) {
        showError('You do not have permission to delete certifications.');
      } else if (error.response?.data?.error?.message) {
        showError(error.response.data.error.message);
      } else {
        showError('Failed to delete certification');
      }
    }
  };

  const filteredCertifications = certifications.filter(cert => {
    const matchesSearch = searchTerm === '' || 
      cert.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLevel = filterLevel === 'all' || cert.level === filterLevel;
    const matchesActive = filterActive === 'all' || cert.is_active === filterActive;
    
    return matchesSearch && matchesLevel && matchesActive;
  });

  const getLevelColor = (level?: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-900/50 border-green-600 text-green-300';
      case 'intermediate':
        return 'bg-blue-900/50 border-blue-600 text-blue-300';
      case 'advanced':
        return 'bg-purple-900/50 border-purple-600 text-purple-300';
      case 'expert':
        return 'bg-red-900/50 border-red-600 text-red-300';
      default:
        return 'bg-gray-700 border-gray-600 text-gray-300';
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Certification Management</h2>
          <p className="text-gray-400 mt-1">
            Create and manage certification programs
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchCertifications}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Certification
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-800/50 rounded-lg p-4 flex flex-wrap gap-4">
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search certifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
        
        <select
          value={filterLevel}
          onChange={(e) => setFilterLevel(e.target.value as any)}
          className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
        >
          <option value="all">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
          <option value="expert">Expert</option>
        </select>
        
        <select
          value={filterActive === 'all' ? 'all' : filterActive.toString()}
          onChange={(e) => setFilterActive(e.target.value === 'all' ? 'all' : e.target.value === 'true')}
          className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
        >
          <option value="all">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {/* Certifications Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCertifications.map((cert) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-800/50 rounded-lg p-6 border border-gray-700/50 hover:border-cyan-500/50 transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  {cert.image?.url ? (
                    <img 
                      src={cert.image.url} 
                      alt={cert.name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-lg flex items-center justify-center">
                      <Award className="w-8 h-8 text-white" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {cert.name}
                    </h3>
                    <span className={`inline-flex px-2 py-1 text-xs rounded ${getLevelColor(cert.level)}`}>
                      {cert.level}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedCert(cert);
                      setShowEditModal(true);
                    }}
                    className="p-1 text-cyan-400 hover:text-cyan-300"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteCertification(cert.id!)}
                    className="p-1 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-gray-300 mb-4 line-clamp-2">
                {cert.description}
              </p>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Validity</span>
                  <span className="text-white">
                    {cert.validity_duration} days
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Passing Score</span>
                  <span className="text-white">
                    {cert.passing_score}/{cert.max_score}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Total Instances</span>
                  <span className="text-white flex items-center gap-1">
                    <BadgeCheck className="w-3 h-3" />
                    {cert.instance_count || 0}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                <span className={`px-3 py-1 text-sm rounded border ${
                  cert.is_active
                    ? 'bg-green-900/50 border-green-600 text-green-300'
                    : 'bg-gray-700 border-gray-600 text-gray-300'
                }`}>
                  {cert.is_active ? 'Active' : 'Inactive'}
                </span>
                
                <span className="text-xs text-gray-400">
                  Created {formatDate(cert.created_at)}
                </span>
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

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setNewCert({
            name: '',
            description: '',
            category: '',
            level: DtoCertificationRequestLevelEnum.Beginner,
            validity_duration: 365,
            passing_score: 70,
            max_score: 100,
            image_id: undefined
          });
          setImagePreview(null);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }}
        className="max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <h3 className="text-xl font-bold text-white mb-4">
          Create New Certification
        </h3>
            
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Certification Name *
            </label>
            <input
              type="text"
              value={newCert.name}
              onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              placeholder="e.g., Sui Developer Certification"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Description *
            </label>
            <textarea
              value={newCert.description}
              onChange={(e) => setNewCert({ ...newCert, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              placeholder="Describe what this certification represents..."
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Category *
            </label>
            <select
              value={newCert.category}
              onChange={(e) => setNewCert({ ...newCert, category: e.target.value })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              required
            >
              <option value="">Select a category</option>
              {categories.map((category, index) => (
                <option key={category.id || `category-${index}`} value={category.name || ''}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Level *
              </label>
              <select
                value={newCert.level}
                onChange={(e) => setNewCert({ ...newCert, level: e.target.value as DtoCertificationRequestLevelEnum })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              >
                <option value={DtoCertificationRequestLevelEnum.Beginner}>Beginner</option>
                <option value={DtoCertificationRequestLevelEnum.Intermediate}>Intermediate</option>
                <option value={DtoCertificationRequestLevelEnum.Advanced}>Advanced</option>
                <option value={DtoCertificationRequestLevelEnum.Expert}>Expert</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Validity Duration (days) *
              </label>
              <input
                type="number"
                value={newCert.validity_duration}
                onChange={(e) => setNewCert({ ...newCert, validity_duration: parseInt(e.target.value) })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                min="1"
                required
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Passing Score *
              </label>
              <input
                type="number"
                value={newCert.passing_score}
                onChange={(e) => setNewCert({ ...newCert, passing_score: parseInt(e.target.value) })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                min="0"
                max="100"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Max Score *
              </label>
              <input
                type="number"
                value={newCert.max_score}
                onChange={(e) => setNewCert({ ...newCert, max_score: parseInt(e.target.value) })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                min="1"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Badge Image (optional)
            </label>
            <div className="space-y-2">
              {imagePreview && (
                <div className="relative">
                  <img 
                    src={imagePreview} 
                    alt="Badge preview" 
                    className="w-32 h-32 object-cover rounded-lg border border-gray-600"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null);
                      setNewCert({ ...newCert, image_id: undefined });
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-500"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {uploadingImage ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    {imagePreview ? 'Change Image' : 'Upload Image'}
                  </>
                )}
              </button>
              <p className="text-xs text-gray-400">
                Accepted formats: JPEG, PNG, GIF, WebP (Max 10MB)
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={() => {
              setShowCreateModal(false);
              setNewCert({
                name: '',
                description: '',
                category: '',
                level: DtoCertificationRequestLevelEnum.Beginner,
                validity_duration: 365,
                passing_score: 70,
                max_score: 100,
                image_id: undefined
              });
              setImagePreview(null);
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            onClick={handleCreateCertification}
            className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500"
          >
            Create Certification
          </button>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedCert(null);
        }}
        className="max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        {selectedCert && (
          <>
            <h3 className="text-xl font-bold text-white mb-4">
              Edit Certification
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Certification Name *
                </label>
                <input
                  type="text"
                  value={selectedCert.name || ''}
                  onChange={(e) => setSelectedCert({ ...selectedCert, name: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Description *
                </label>
                <textarea
                  value={selectedCert.description || ''}
                  onChange={(e) => setSelectedCert({ ...selectedCert, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Category *
                </label>
                <select
                  value={selectedCert.category || ''}
                  onChange={(e) => setSelectedCert({ ...selectedCert, category: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category, index) => (
                    <option key={category.id || `category-${index}`} value={category.name || ''}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Level *
                  </label>
                  <select
                    value={selectedCert.level || 'beginner'}
                    onChange={(e) => setSelectedCert({ ...selectedCert, level: e.target.value as CertificationLevel })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Validity Duration (days) *
                  </label>
                  <input
                    type="number"
                    value={selectedCert.validity_duration || 365}
                    onChange={(e) => setSelectedCert({ ...selectedCert, validity_duration: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    min="1"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Passing Score *
                  </label>
                  <input
                    type="number"
                    value={selectedCert.passing_score || 70}
                    onChange={(e) => setSelectedCert({ ...selectedCert, passing_score: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    min="0"
                    max="100"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Max Score *
                  </label>
                  <input
                    type="number"
                    value={selectedCert.max_score || 100}
                    onChange={(e) => setSelectedCert({ ...selectedCert, max_score: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    min="1"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCert.is_active || false}
                    onChange={(e) => setSelectedCert({ ...selectedCert, is_active: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-600 bg-gray-900 text-cyan-600 focus:ring-cyan-500"
                  />
                  <span>Active</span>
                </label>
              </div>
              
              <div className="p-4 bg-gray-700/50 rounded-lg">
                <p className="text-sm text-gray-400">
                  <strong>Instance Count:</strong> {selectedCert.instance_count || 0}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  <strong>Created:</strong> {formatDate(selectedCert.created_at)}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  <strong>Updated:</strong> {formatDate(selectedCert.updated_at)}
                </p>
                {selectedCert.image?.url && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-400 mb-2">Current Badge:</p>
                    <img 
                      src={selectedCert.image.url} 
                      alt="Current badge" 
                      className="w-24 h-24 object-cover rounded-lg border border-gray-600"
                    />
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedCert(null);
                }}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateCertification}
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