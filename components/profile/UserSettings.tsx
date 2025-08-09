'use client';

import { useState } from 'react';
import { useCleanAuth } from '@/src/presentation/hooks/useCleanAuth';
import { Shield, Bell, Eye, Trash2, AlertCircle, Settings, BookmarkIcon, Wallet } from 'lucide-react';
import { toast } from '@/src/presentation/utils/toast';
import { UserPreferencesModal } from '@/components/preferences/UserPreferencesModal';
import { BookmarksList } from '@/components/bookmarks/BookmarksList';
import { WalletConnect } from '@/components/wallet/WalletConnect';

export default function UserSettings() {
  const { auth, clearAuth } = useCleanAuth();
  const user = auth?.user;
  const logout = clearAuth;
  const [settings, setSettings] = useState({
    emailNotifications: true,
    publicProfile: true,
    showEmail: false,
    showTwitter: true,
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'settings' | 'preferences' | 'bookmarks' | 'wallet'>('settings');

  const handleSettingChange = (setting: keyof typeof settings) => {
    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
    
    // In a real app, you would save this to the backend
    toast.success('Settings updated');
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      toast.error('Please type DELETE to confirm');
      return;
    }

    // In a real app, this would call an API to delete the account
    toast('Account deletion is not implemented in demo', { icon: 'ℹ️' });
    setShowDeleteConfirm(false);
    setDeleteConfirmText('');
  };

  const tabs = [
    { id: 'settings' as const, label: 'Privacy & Security', icon: Shield },
    { id: 'preferences' as const, label: 'Preferences', icon: Settings },
    { id: 'bookmarks' as const, label: 'Bookmarks', icon: BookmarkIcon },
    { id: 'wallet' as const, label: 'Wallet', icon: Wallet },
  ];

  return (
    <div className="space-y-8">
      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-800/50 backdrop-blur-sm rounded-lg p-1 border border-gray-700">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'settings' && (
        <div className="space-y-8">
      {/* Privacy Settings */}
      <section>
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Privacy Settings
        </h3>
        
        <div className="space-y-4 bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">Public Profile</h4>
              <p className="text-sm text-gray-400">Make your profile visible to everyone</p>
            </div>
            <button
              onClick={() => handleSettingChange('publicProfile')}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                settings.publicProfile ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  settings.publicProfile ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">Show Email Address</h4>
              <p className="text-sm text-gray-400">Display your email on your public profile</p>
            </div>
            <button
              onClick={() => handleSettingChange('showEmail')}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                settings.showEmail ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  settings.showEmail ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">Show Twitter Handle</h4>
              <p className="text-sm text-gray-400">Display your Twitter/X username if connected</p>
            </div>
            <button
              onClick={() => handleSettingChange('showTwitter')}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                settings.showTwitter ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  settings.showTwitter ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Notification Settings */}
      <section>
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Notifications
        </h3>
        
        <div className="space-y-4 bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">Email Notifications</h4>
              <p className="text-sm text-gray-400">Receive updates about your articles and projects</p>
            </div>
            <button
              onClick={() => handleSettingChange('emailNotifications')}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                settings.emailNotifications ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  settings.emailNotifications ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section>
        <h3 className="text-xl font-semibold text-red-400 mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          Danger Zone
        </h3>
        
        <div className="bg-red-900/10 backdrop-blur-sm rounded-lg p-6 border border-red-900/50">
          <h4 className="text-white font-medium mb-2">Delete Account</h4>
          <p className="text-sm text-gray-400 mb-4">
            Once you delete your account, there is no going back. All your data will be permanently removed.
          </p>
          
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Delete My Account
            </button>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-red-900/20 border border-red-700 rounded-lg">
                <p className="text-red-400 text-sm mb-3">
                  This action cannot be undone. To confirm, type <strong>DELETE</strong> below:
                </p>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-red-500"
                  placeholder="Type DELETE to confirm"
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeleteConfirmText('');
                  }}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleteConfirmText !== 'DELETE'}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                >
                  Permanently Delete Account
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Session Management */}
      <section>
        <h3 className="text-xl font-semibold text-white mb-4">Session Management</h3>
        
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
          <p className="text-gray-400 mb-4">
            You are currently logged in as <strong className="text-white">{user?.username || 'User'}</strong>
          </p>
          <button
            onClick={logout}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
          >
            Log Out
          </button>
        </div>
      </section>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  User Preferences
                </h3>
                <p className="text-gray-400 text-sm mt-1">
                  Customize your experience with theme, language, and display settings
                </p>
              </div>
              <button
                onClick={() => setShowPreferencesModal(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Edit Preferences
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Theme:</span>
                  <span className="text-white">System Default</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Language:</span>
                  <span className="text-white">English</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Default View:</span>
                  <span className="text-white">List</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Items per Page:</span>
                  <span className="text-white">10</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Email Notifications:</span>
                  <span className="text-green-400">Enabled</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Push Notifications:</span>
                  <span className="text-green-400">Enabled</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bookmarks Tab */}
      {activeTab === 'bookmarks' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <BookmarkIcon className="w-5 h-5" />
              Your Bookmarks
            </h3>
            <p className="text-gray-400 text-sm mb-6">
              Manage your saved articles, projects, and users
            </p>
            
            <BookmarksList 
              showFilters={true}
              itemsPerPage={5}
              showContentDetails={true}
            />
          </div>
        </div>
      )}

      {/* Wallet Tab */}
      {activeTab === 'wallet' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-gray-800/60 via-gray-800/50 to-gray-900/60 backdrop-blur-sm rounded-xl p-6 border border-cyan-500/20 shadow-lg shadow-cyan-500/5">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-lg">
                <Wallet className="w-5 h-5 text-cyan-400" />
              </div>
              Wallet Connection
            </h3>
            <p className="text-gray-400 text-sm mb-6">
              Connect your Slush wallet to interact with Sui blockchain features
            </p>
            
            <WalletConnect 
              showInProfile={true}
              onConnect={(address) => {
                console.log('Wallet connected:', address);
              }}
            />
            
            <div className="mt-6 p-4 bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border border-cyan-500/30 rounded-xl backdrop-blur-sm">
              <h4 className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 font-semibold mb-3">Why connect your wallet?</h4>
              <ul className="text-sm text-gray-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 mt-0.5">•</span>
                  <span>Claim NFT certificates for completed courses</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 mt-0.5">•</span>
                  <span>Participate in governance voting</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 mt-0.5">•</span>
                  <span>Earn rewards and achievements</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 mt-0.5">•</span>
                  <span>Access exclusive content and features</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* User Preferences Modal */}
      <UserPreferencesModal
        isOpen={showPreferencesModal}
        onClose={() => setShowPreferencesModal(false)}
      />
    </div>
  );
}