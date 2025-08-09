/**
 * User Preferences Modal Component
 * 
 * Modal for managing user preferences including theme, notifications, and display settings
 */

'use client';

import { useState } from 'react';
import { Dialog } from '@radix-ui/react-dialog';
import { 
  useUserPreferences, 
  useThemePreference, 
  useNotificationPreferences,
  useViewPreference,
  useItemsPerPagePreference 
} from '@/presentation/hooks/data/useUserPreferences';
import { 
  THEME_OPTIONS, 
  VIEW_OPTIONS, 
  ITEMS_PER_PAGE_OPTIONS,
  PREFERENCES_CONSTRAINTS 
} from '@/types/preferences';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/Modal';

interface UserPreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UserPreferencesModal({ isOpen, onClose }: UserPreferencesModalProps) {
  const { preferences, loading, error, updatePreferences, resetPreferences } = useUserPreferences();
  const [localChanges, setLocalChanges] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  if (loading) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="User Preferences">
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
        </div>
      </Modal>
    );
  }

  if (error) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="User Preferences">
        <div className="p-6">
          <div className="text-red-500 mb-4">Error: {error}</div>
          <Button onClick={onClose}>Close</Button>
        </div>
      </Modal>
    );
  }

  const currentPrefs = { ...preferences, ...localChanges };

  const handleSave = async () => {
    if (Object.keys(localChanges).length === 0) {
      onClose();
      return;
    }

    setSaving(true);
    try {
      const success = await updatePreferences(localChanges);
      if (success) {
        setLocalChanges({});
        onClose();
      }
    } catch (err) {
      console.error('Failed to save preferences:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!resetConfirm) {
      setResetConfirm(true);
      return;
    }

    setSaving(true);
    try {
      const success = await resetPreferences();
      if (success) {
        setLocalChanges({});
        setResetConfirm(false);
      }
    } catch (err) {
      console.error('Failed to reset preferences:', err);
    } finally {
      setSaving(false);
    }
  };

  const updateLocalPref = (key: string, value: any) => {
    setLocalChanges((prev: any) => ({ ...prev, [key]: value }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="User Preferences" size="lg">
      <div className="p-6 space-y-6">
        {/* Theme Settings */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Appearance</h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Theme
            </label>
            <select
              value="dark"
              disabled
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
            >
              <option value="dark">Dark (Fixed)</option>
            </select>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Theme is temporarily fixed to dark mode
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Default View
            </label>
            <select
              value={currentPrefs?.default_view || 'list'}
              onChange={(e) => updateLocalPref('default_view', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            >
              {VIEW_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Items per Page
            </label>
            <select
              value={currentPrefs?.items_per_page || 10}
              onChange={(e) => updateLocalPref('items_per_page', parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            >
              {ITEMS_PER_PAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Language Settings */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Language</h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Preferred Language
            </label>
            <Input
              type="text"
              value={currentPrefs?.language || 'en'}
              onChange={(e) => updateLocalPref('language', e.target.value)}
              placeholder="Language code (e.g., en, es, fr)"
              maxLength={PREFERENCES_CONSTRAINTS.language.maxLength}
              className="w-full"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Enter a language code (2-5 characters, e.g., en, es, fr, zh-CN)
            </p>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Notifications</h3>
          
          <div className="space-y-3">
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={currentPrefs?.email_notifications ?? true}
                onChange={(e) => updateLocalPref('email_notifications', e.target.checked)}
                className="w-4 h-4 text-cyan-600 border-gray-300 rounded focus:ring-cyan-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Email notifications for important updates
              </span>
            </label>

          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
          <div>
            <Button
              onClick={handleReset}
              variant="outline"
              disabled={saving}
              className={resetConfirm ? 'bg-red-50 border-red-300 text-red-700 hover:bg-red-100' : ''}
            >
              {resetConfirm ? 'Confirm Reset' : 'Reset to Defaults'}
            </Button>
            {resetConfirm && (
              <Button
                onClick={() => setResetConfirm(false)}
                variant="ghost"
                size="sm"
                className="ml-2"
              >
                Cancel
              </Button>
            )}
          </div>

          <div className="flex space-x-3">
            <Button
              onClick={onClose}
              variant="outline"
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || Object.keys(localChanges).length === 0}
              className="bg-cyan-600 hover:bg-cyan-700 text-white"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </div>

        {/* Unsaved Changes Indicator */}
        {Object.keys(localChanges).length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
            <p className="text-sm text-yellow-800">
              You have unsaved changes. Click &quot;Save Changes&quot; to apply them.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}