'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Coins, Plus, Edit, Trash2, Search, Filter,
  ChevronLeft, ChevronRight, RefreshCw, TrendingUp,
  Clock, User, Award, Calendar, ArrowUpRight,
  ArrowDownRight, MoreVertical, Gift, Target, Zap
} from 'lucide-react';
import { useToast } from '@/src/presentation/contexts/ToastContext';
import { pointsApi, usersApi } from '@/src/infrastructure/api/client';
import type { DtoPointHistoryResponse, DtoUserResponse } from '@/src/infrastructure/api/generated/models';

interface PointsFilters {
  type?: 'earned' | 'spent' | 'transferred' | 'bonus';
  startDate?: string;
  endDate?: string;
  userId?: string;
}

export default function PointsManager() {
  const [transactions, setTransactions] = useState<DtoPointHistoryResponse[]>([]);
  const [users, setUsers] = useState<DtoUserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<PointsFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [showAwardModal, setShowAwardModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<DtoUserResponse | null>(null);
  const [awardAmount, setAwardAmount] = useState(0);
  const [awardReason, setAwardReason] = useState('');
  const { showSuccess, showError } = useToast();

  const perPage = 10;

  // Fetch points transactions
  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await pointsApi.v1PointsHistoryGet({
        page: currentPage,
        perPage
      });

      if (response.data?.data) {
        setTransactions(response.data.data);
        setTotalItems(response.data.meta?.total || 0);
        setTotalPages(response.data.meta?.total_pages || 1);
      }
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      showError('Failed to load points transactions');
    } finally {
      setLoading(false);
    }
  };

  // Fetch users for selection
  const fetchUsers = async () => {
    try {
      const response = await usersApi.v1UsersGet({ idx: 1, size: 100 });
      if (response.data?.data) {
        setUsers(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchUsers();
  }, [currentPage, filters]);

  // Award points to user
  const handleAwardPoints = async () => {
    if (!selectedUser || awardAmount <= 0) {
      showError('Please select a user and enter a valid amount');
      return;
    }

    try {
      await pointsApi.v1PointsAddPost({
        request: {
          user_id: selectedUser.id!,
          amount: awardAmount,
          reason: awardReason || 'Manual award by admin',
          type: 'bonus'
        }
      });
      showSuccess(`${awardAmount} points awarded to User #${selectedUser.id}`);
      setShowAwardModal(false);
      setSelectedUser(null);
      setAwardAmount(0);
      setAwardReason('');
      fetchTransactions();
    } catch (error) {
      showError('Failed to award points');
    }
  };

  // Deduct points from user
  const handleDeductPoints = async (userId: number, amount: number, reason: string) => {
    if (!confirm(`Deduct ${amount} points from user?`)) return;

    try {
      await pointsApi.v1PointsSubtractPost({
        request: {
          user_id: userId,
          amount,
          reason,
          type: 'admin_deduction'
        }
      });
      showSuccess('Points deducted successfully');
      fetchTransactions();
    } catch (error) {
      showError('Failed to deduct points');
    }
  };

  // Delete transaction - not available in current API
  const handleDeleteTransaction = async (id: number) => {
    // Note: Delete transaction API is not available in the current API
    showError('Delete functionality is not available');
  };

  const getTypeColor = (type: string | undefined) => {
    switch (type) {
      case 'earned': return 'bg-green-500/20 text-green-400';
      case 'spent': return 'bg-red-500/20 text-red-400';
      case 'transferred': return 'bg-blue-500/20 text-blue-400';
      case 'bonus': return 'bg-yellow-500/20 text-yellow-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  // Calculate statistics
  const totalEarned = transactions
    .filter(t => t.type === 'earned' || t.type === 'bonus')
    .reduce((sum, t) => sum + (typeof t.amount === 'number' ? t.amount : 0), 0);
  
  const totalSpent = transactions
    .filter(t => t.type === 'spent')
    .reduce((sum, t) => sum + Math.abs(typeof t.amount === 'number' ? t.amount : 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Coins className="w-7 h-7 text-amber-400" />
              Points Management
            </h2>
            <p className="text-gray-400 mt-1">Manage user points and transactions</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAwardModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 text-white rounded-lg hover:from-amber-600 hover:to-yellow-700 transition-all flex items-center gap-2"
            >
              <Gift className="w-4 h-4" />
              Award Points
            </button>
            <button
              onClick={fetchTransactions}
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
                <p className="text-gray-400 text-sm">Total Transactions</p>
                <p className="text-2xl font-bold text-white">{totalItems}</p>
              </div>
              <Zap className="w-8 h-8 text-amber-400" />
            </div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Points Earned</p>
                <p className="text-2xl font-bold text-green-400">+{totalEarned}</p>
              </div>
              <ArrowUpRight className="w-8 h-8 text-green-400" />
            </div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Points Spent</p>
                <p className="text-2xl font-bold text-red-400">-{totalSpent}</p>
              </div>
              <ArrowDownRight className="w-8 h-8 text-red-400" />
            </div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Active Users</p>
                <p className="text-2xl font-bold text-white">{users.length}</p>
              </div>
              <User className="w-8 h-8 text-blue-400" />
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-amber-500"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
              showFilters ? 'bg-amber-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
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
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-4 p-4 bg-gray-700/50 rounded-lg">
                <select
                  value={filters.type || ''}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value as any || undefined })}
                  className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All Types</option>
                  <option value="earned">Earned</option>
                  <option value="spent">Spent</option>
                  <option value="transferred">Transferred</option>
                  <option value="bonus">Bonus</option>
                </select>

                <select
                  value={filters.userId || ''}
                  onChange={(e) => setFilters({ ...filters, userId: e.target.value })}
                  className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All Users</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>User #{user.id}</option>
                  ))}
                </select>

                <input
                  type="date"
                  value={filters.startDate || ''}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                  className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
                  placeholder="Start Date"
                />

                <input
                  type="date"
                  value={filters.endDate || ''}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                  className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
                  placeholder="End Date"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Transactions Table */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-900/50 border-b border-gray-700">
              <tr>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Transaction ID</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">User</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Type</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Amount</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Reason</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Date</th>
                <th className="p-4 text-left text-sm font-semibold text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center">
                    <div className="flex items-center justify-center">
                      <RefreshCw className="w-6 h-6 text-amber-400 animate-spin" />
                    </div>
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    No transactions found
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr key={transaction.id} className="border-b border-gray-700 hover:bg-gray-700/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-mono text-sm">#{transaction.id}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-300">User</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getTypeColor(transaction.type)}`}>
                        {transaction.type}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className={`flex items-center gap-1 font-semibold ${
                        transaction.type === 'earned' || transaction.type === 'bonus' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {transaction.type === 'earned' || transaction.type === 'bonus' ? '+' : '-'}
                        <Coins className="w-4 h-4" />
                        <span>{Math.abs(typeof transaction.amount === 'number' ? transaction.amount : 0)}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="text-gray-300 text-sm line-clamp-2">{transaction.description || 'No reason provided'}</p>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1 text-gray-400 text-sm">
                        <Calendar className="w-4 h-4" />
                        {new Date(transaction.created_at!).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDeleteTransaction(transaction.id!)}
                          className="p-1 hover:bg-gray-700 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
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
            Showing {((currentPage - 1) * perPage) + 1} to {Math.min(currentPage * perPage, totalItems)} of {totalItems} transactions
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

      {/* Award Points Modal */}
      <AnimatePresence>
        {showAwardModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowAwardModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-800 rounded-xl p-6 max-w-md w-full border border-gray-700"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Gift className="w-6 h-6 text-amber-400" />
                Award Points
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Select User *
                  </label>
                  <select
                    value={selectedUser?.id || ''}
                    onChange={(e) => {
                      const user = users.find(u => u.id === parseInt(e.target.value));
                      setSelectedUser(user || null);
                    }}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="">Choose a user</option>
                    {users.map(user => (
                      <option key={user.id} value={user.id}>
                        User #{user.id}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Amount *
                  </label>
                  <input
                    type="number"
                    value={awardAmount}
                    onChange={(e) => setAwardAmount(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-amber-500"
                    placeholder="Enter points amount"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Reason
                  </label>
                  <textarea
                    value={awardReason}
                    onChange={(e) => setAwardReason(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-amber-500 h-24 resize-none"
                    placeholder="Enter reason for awarding points"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowAwardModal(false)}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAwardPoints}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 text-white rounded-lg hover:from-amber-600 hover:to-yellow-700 transition-all"
                >
                  Award Points
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}