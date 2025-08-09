'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Building2,
  Plus,
  Edit3,
  Trash2,
  Search,
  Globe,
  Twitter,
  Users,
  Calendar,
  CheckCircle,
  XCircle,
  RefreshCw,
  Mail,
  Link
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { organizationsApi } from '@/src/infrastructure/api/client';
import { DtoOrganizationResponse, DtoCreateOrganizationRequest } from '@/src/infrastructure/api/generated/models';

type OrgStatus = 'active' | 'inactive' | 'suspended';

export default function OrganizationManager() {
  const [organizations, setOrganizations] = useState<DtoOrganizationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<OrgStatus | 'all'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<DtoOrganizationResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const [newOrg, setNewOrg] = useState<DtoCreateOrganizationRequest>({
    name: '',
    description: '',
    website: '',
    twitter_username: '',
    email: '',
    logo_url: ''
  });

  useEffect(() => {
    fetchOrganizations();
  }, [currentPage, filterStatus]);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const response = await organizationsApi.v1OrganizationsGet({
        page: currentPage,
        perPage: 20,
        status: filterStatus !== 'all' ? filterStatus : undefined,
      });
      
      if (response.data?.data) {
        setOrganizations(response.data.data);
        const total = response.data.meta?.total || 0;
        setTotalPages(Math.ceil(total / 20));
      }
    } catch (error) {
      console.error('Failed to fetch organizations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrganization = async () => {
    try {
      await organizationsApi.v1OrganizationsPost({
        request: newOrg
      });
      
      setShowCreateModal(false);
      fetchOrganizations();
      alert('Organization created successfully');
      
      // Reset form
      setNewOrg({
        name: '',
        description: '',
        website: '',
        twitter_username: '',
        email: '',
        logo_url: ''
      });
    } catch (error) {
      console.error('Failed to create organization:', error);
      alert('Failed to create organization');
    }
  };

  const handleUpdateOrganization = async () => {
    if (!selectedOrg) return;
    
    try {
      await organizationsApi.v1OrganizationsIdPut({
        id: selectedOrg.id!,
        request: selectedOrg as any
      });
      
      setShowEditModal(false);
      fetchOrganizations();
      alert('Organization updated successfully');
    } catch (error) {
      console.error('Failed to update organization:', error);
      alert('Failed to update organization');
    }
  };

  const handleDeleteOrganization = async (orgId: number) => {
    if (!confirm('Are you sure you want to delete this organization?')) return;
    
    try {
      await organizationsApi.v1OrganizationsIdDelete({ id: orgId });
      fetchOrganizations();
      alert('Organization deleted successfully');
    } catch (error) {
      console.error('Failed to delete organization:', error);
      alert('Failed to delete organization');
    }
  };

  const handleUpdateStatus = async (orgId: number, status: OrgStatus) => {
    try {
      await organizationsApi.v1OrganizationsIdStatusPut({
        id: orgId,
        request: { status }
      });
      
      setOrganizations(organizations.map(org => 
        org.id === orgId ? { ...org, status } : org
      ));
      
      alert(`Organization status updated to ${status}`);
    } catch (error) {
      console.error('Failed to update organization status:', error);
      alert('Failed to update organization status');
    }
  };

  const filteredOrganizations = organizations.filter(org => {
    const matchesSearch = searchTerm === '' || 
      org.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Organization Management</h2>
          <p className="text-gray-400 mt-1">
            Manage partner organizations and companies
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchOrganizations}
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
            Add Organization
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
              placeholder="Search organizations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
        
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as any)}
          className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* Organizations Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOrganizations.map((org) => (
            <motion.div
              key={org.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-800/50 rounded-lg p-6 border border-gray-700/50 hover:border-cyan-500/50 transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  {org.logo_url ? (
                    <img 
                      src={org.logo_url} 
                      alt={org.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {org.name}
                    </h3>
                    <p className="text-sm text-gray-400">
                      ID: {org.id}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedOrg(org);
                      setShowEditModal(true);
                    }}
                    className="p-1 text-cyan-400 hover:text-cyan-300"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteOrganization(org.id!)}
                    className="p-1 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {org.description && (
                <p className="text-sm text-gray-300 mb-4 line-clamp-2">
                  {org.description}
                </p>
              )}

              <div className="space-y-2 mb-4">
                {org.website && (
                  <a 
                    href={org.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300"
                  >
                    <Globe className="w-3 h-3" />
                    Website
                  </a>
                )}
                {org.twitter_username && (
                  <a 
                    href={`https://twitter.com/${org.twitter_username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300"
                  >
                    <Twitter className="w-3 h-3" />
                    @{org.twitter_username}
                  </a>
                )}
                {org.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Mail className="w-3 h-3" />
                    {org.email}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                <select
                  value={org.status || 'active'}
                  onChange={(e) => handleUpdateStatus(org.id!, e.target.value as OrgStatus)}
                  className={`px-3 py-1 text-sm rounded border ${
                    org.status === 'active' 
                      ? 'bg-green-900/50 border-green-600 text-green-300'
                      : org.status === 'suspended'
                      ? 'bg-red-900/50 border-red-600 text-red-300'
                      : 'bg-gray-700 border-gray-600 text-gray-300'
                  }`}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
                
                <div className="text-xs text-gray-400">
                  <div className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {org.member_count || 0} members
                  </div>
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

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setNewOrg({
            name: '',
            description: '',
            website: '',
            twitter_username: '',
            email: '',
            logo_url: ''
          });
        }}
        className="max-w-md w-full"
      >
        <h3 className="text-xl font-bold text-white mb-4">
          Create New Organization
        </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Organization Name *
                </label>
                <input
                  type="text"
                  value={newOrg.name}
                  onChange={(e) => setNewOrg({ ...newOrg, name: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="e.g., Mysten Labs"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Description
                </label>
                <textarea
                  value={newOrg.description}
                  onChange={(e) => setNewOrg({ ...newOrg, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="Brief description of the organization..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Website
                </label>
                <input
                  type="url"
                  value={newOrg.website}
                  onChange={(e) => setNewOrg({ ...newOrg, website: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="https://example.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Twitter Username
                </label>
                <input
                  type="text"
                  value={newOrg.twitter_username}
                  onChange={(e) => setNewOrg({ ...newOrg, twitter_username: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="@username"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={newOrg.email}
                  onChange={(e) => setNewOrg({ ...newOrg, email: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="contact@example.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Logo URL
                </label>
                <input
                  type="url"
                  value={newOrg.logo_url}
                  onChange={(e) => setNewOrg({ ...newOrg, logo_url: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="https://example.com/logo.png"
                />
              </div>
            </div>
        
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={() => {
              setShowCreateModal(false);
              setNewOrg({
                name: '',
                description: '',
                website: '',
                twitter_username: '',
                email: '',
                logo_url: ''
              });
            }}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            onClick={handleCreateOrganization}
            className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500"
          >
            Create Organization
          </button>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedOrg(null);
        }}
        className="max-w-md w-full"
      >
        {selectedOrg && (
          <>
            <h3 className="text-xl font-bold text-white mb-4">
              Edit Organization
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Organization Name
                </label>
                <input
                  type="text"
                  value={selectedOrg.name || ''}
                  onChange={(e) => setSelectedOrg({ ...selectedOrg, name: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Description
                </label>
                <textarea
                  value={selectedOrg.description || ''}
                  onChange={(e) => setSelectedOrg({ ...selectedOrg, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Website
                </label>
                <input
                  type="url"
                  value={selectedOrg.website || ''}
                  onChange={(e) => setSelectedOrg({ ...selectedOrg, website: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Twitter Username
                </label>
                <input
                  type="text"
                  value={selectedOrg.twitter_username || ''}
                  onChange={(e) => setSelectedOrg({ ...selectedOrg, twitter_username: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={selectedOrg.email || ''}
                  onChange={(e) => setSelectedOrg({ ...selectedOrg, email: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Logo URL
                </label>
                <input
                  type="url"
                  value={selectedOrg.logo_url || ''}
                  onChange={(e) => setSelectedOrg({ ...selectedOrg, logo_url: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedOrg(null);
                }}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateOrganization}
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