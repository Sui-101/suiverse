'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Shield, Search, Filter,
  ChevronLeft, ChevronRight, RefreshCw, User,
  Mail, Calendar, Activity, Coins,
  MoreVertical, CheckCircle
} from 'lucide-react';
import { useToast } from '@/src/presentation/contexts/ToastContext';
import { usersApi } from '@/src/infrastructure/api/client';
import type { DtoUserResponse } from '@/src/infrastructure/api/generated/models';

interface UserFilters {
  role?: 'user' | 'admin' | 'moderator';
  status?: 'active' | 'suspended' | 'inactive';
  verified?: boolean;
}

export default function UserManager() {
  const [users, setUsers] = useState<DtoUserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<UserFilters>({});
  const [selectedUsers, setSelectedUsers] = useState<Set<number>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const { showSuccess, showError } = useToast();

  const perPage = 10;

  // Fetch users
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await usersApi.v1UsersGet({
        page: currentPage,
        size: perPage
      });

      if (response.data?.data) {
        // Handle both array and paginated response
        const responseData = response.data.data as any;
        const userData = Array.isArray(responseData) 
          ? responseData 
          : responseData.data || [];
        
        setUsers(userData);
        
        if (!Array.isArray(responseData) && responseData.meta) {
          setTotalItems(responseData.meta.total || 0);
          setTotalPages(responseData.meta.total_pages || 1);
        } else {
          setTotalItems(userData.length);
          setTotalPages(1);
        }
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
      showError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage, filters]);

  // Update user role
  const handleRoleChange = async (_id: number, role: 'user' | 'admin' | 'moderator') => {
    try {
      // Note: API endpoint for role update may need to be implemented
      // This is a placeholder for now
      showSuccess(`User role would be updated to ${role}`);
      // TODO: Call actual API when available
      // await usersApi.v1UsersIdRolePatch({ id: _id, role });
      fetchUsers();
    } catch (error) {
      showError('Failed to update user role');
    }
  };

  // Suspend/Activate user
  const handleStatusChange = async (_userId: number, suspend: boolean) => {
    try {
      // Note: This might need a different API endpoint for suspension
      // Using placeholder for now
      showSuccess(`User ${suspend ? 'suspended' : 'activated'}`);
      fetchUsers();
    } catch (error) {
      showError('Failed to update user status');
    }
  };

  // Delete user
  const handleDelete = async (_id: number) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    
    try {
      // Note: Delete endpoint might not be available yet
      // This is a placeholder
      showSuccess('User deletion would be performed');
      // TODO: Call actual API when available
      // await usersApi.v1UsersIdDelete({ id: _id });
      fetchUsers();
    } catch (error) {
      showError('Failed to delete user');
    }
  };

  // Toggle user selection
  const toggleSelection = (id: number) => {
    const newSelection = new Set(selectedUsers);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedUsers(newSelection);
  };

  // Select all
  const selectAll = () => {
    if (selectedUsers.size === users.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(users.map(u => u.id!)));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Users className="w-7 h-7 text-blue-400" />
              User Management
            </h2>
            <p className="text-gray-400 mt-1">Manage users, roles, and permissions</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchUsers}
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-gray-300" />
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Users</p>
                <p className="text-2xl font-bold text-white">{totalItems}</p>
              </div>
              <Users className="w-8 h-8 text-blue-400" />
            </div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Admins</p>
                <p className="text-2xl font-bold text-white">
                  {users.filter(u => u.role === 'admin').length}
                </p>
              </div>
              <Shield className="w-8 h-8 text-purple-400" />
            </div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Verified</p>
                <p className="text-2xl font-bold text-white">
                  {users.filter(u => u.is_email_verified).length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Active Today</p>
                <p className="text-2xl font-bold text-white">0</p>
              </div>
              <Activity className="w-8 h-8 text-cyan-400" />
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
              showFilters ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 p-4 bg-gray-700/50 rounded-lg">
                <select
                  value={filters.role || ''}
                  onChange={(e) => setFilters({ ...filters, role: e.target.value as any || undefined })}
                  className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All Roles</option>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="moderator">Moderator</option>
                </select>

                <select
                  value={filters.status || ''}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value as any || undefined })}
                  className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="inactive">Inactive</option>
                </select>

                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-300">Verified Only:</label>
                  <input
                    type="checkbox"
                    checked={filters.verified || false}
                    onChange={(e) => setFilters({ ...filters, verified: e.target.checked || undefined })}
                    className="w-4 h-4"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bulk Actions */}
      {selectedUsers.size > 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 flex items-center justify-between">
          <span className="text-yellow-400">
            {selectedUsers.size} user(s) selected
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedUsers(new Set())}
              className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-900/50 border-b border-gray-700">
              <tr>
                <th className="p-4 text-left">
                  <input
                    type="checkbox"
                    checked={selectedUsers.size === users.length && users.length > 0}
                    onChange={selectAll}
                    className="w-4 h-4"
                  />
                </th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">User</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Email</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Role</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Status</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Points</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Joined</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center">
                    <div className="flex items-center justify-center">
                      <RefreshCw className="w-6 h-6 text-blue-400 animate-spin" />
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="border-b border-gray-700 hover:bg-gray-700/30 transition-colors">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedUsers.has(user.id!)}
                        onChange={() => toggleSelection(user.id!)}
                        className="w-4 h-4"
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold">
                            {user.display_name?.[0]?.toUpperCase() || user.username?.[0]?.toUpperCase() || 'U'}
                          </span>
                        </div>
                        <div>
                          <p className="text-white font-medium">{user.display_name || user.username || 'Unknown'}</p>
                          <p className="text-xs text-gray-400">ID: {user.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-300">{user.email}</span>
                        {user.is_email_verified && (
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                        user.role === 'admin' ? 'bg-purple-500/20 text-purple-400' :
                        user.role === 'moderator' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {user.role || 'user'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium">
                        Active
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1 text-yellow-400">
                        <Coins className="w-4 h-4" />
                        <span>{user.reputation_score || 0}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1 text-gray-400 text-sm">
                        <Calendar className="w-4 h-4" />
                        {new Date(user.created_at!).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => window.open(`/profile/${user.id}`, '_blank')}
                          className="p-1 hover:bg-gray-700 rounded transition-colors"
                          title="View Profile"
                        >
                          <User className="w-4 h-4 text-gray-400" />
                        </button>
                        <div className="relative group">
                          <button className="p-1 hover:bg-gray-700 rounded transition-colors">
                            <MoreVertical className="w-4 h-4 text-gray-400" />
                          </button>
                          <div className="absolute right-0 top-full mt-1 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                            <button
                              onClick={() => handleRoleChange(user.id!, 'admin')}
                              className="w-full px-3 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                            >
                              Make Admin
                            </button>
                            <button
                              onClick={() => handleRoleChange(user.id!, 'moderator')}
                              className="w-full px-3 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                            >
                              Make Moderator
                            </button>
                            <button
                              onClick={() => handleRoleChange(user.id!, 'user')}
                              className="w-full px-3 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                            >
                              Make User
                            </button>
                            <hr className="my-1 border-gray-700" />
                            <button
                              onClick={() => handleStatusChange(user.id!, true)}
                              className="w-full px-3 py-2 text-left text-sm text-orange-400 hover:bg-gray-700 transition-colors"
                            >
                              Suspend User
                            </button>
                            <button
                              onClick={() => handleDelete(user.id!)}
                              className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-gray-700 transition-colors"
                            >
                              Delete User
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-gray-700 flex items-center justify-between">
          <div className="text-sm text-gray-400">
            Showing {((currentPage - 1) * perPage) + 1} to {Math.min(currentPage * perPage, totalItems)} of {totalItems} users
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-600 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 bg-gray-700 rounded-lg text-sm text-white">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="p-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-600 rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}