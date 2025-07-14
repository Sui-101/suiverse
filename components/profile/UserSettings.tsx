// components/profile/UserSettings.tsx
'use client';

import { useState } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { Shield, Bell, Eye, Trash2, AlertCircle } from 'lucide-react';
import { useToast } from '@/components/toast';

export default function UserSettings() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    publicProfile: true,
    showEmail: false,
    showTwitter: true,
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const handleSettingChange = (setting: keyof typeof settings) => {
    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
    
    // In a real app, you would save this to the backend
    showToast('Settings updated', 'success');
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      showToast('Please type DELETE to confirm', 'error');
      return;
    }

    // In a real app, this would call an API to delete the account
    showToast('Account deletion is not implemented in demo', 'info');
    setShowDeleteConfirm(false);
    setDeleteConfirmText('');
  };

  return (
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
            You are currently logged in as <strong className="text-white">{user?.email}</strong>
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
  );
}