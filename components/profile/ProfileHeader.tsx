'use client';

import { UserInfo } from '@/src/presentation/hooks/useCleanAuth';
import { Github, Globe, MapPin, Calendar, Edit2, Wallet } from 'lucide-react';
import Image from 'next/image';

interface ProfileHeaderProps {
  user: UserInfo;
  onEdit: () => void;
}

export default function ProfileHeader({ user, onEdit }: ProfileHeaderProps) {
  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700">
      <div className="flex items-start gap-8">
        {/* Avatar */}
        <div className="relative">
          <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-700">
            {user.profile?.url ? (
              <img
                src={user.profile.url}
                alt={user.username || 'User'}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-gray-500">
                {(user.username || 'U').charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          {user.role === 'admin' && (
            <div className="absolute -bottom-2 -right-2 bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-medium">
              Admin
            </div>
          )}
        </div>
        
        {/* Info */}
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">{user.username || 'Anonymous'}</h1>
              <p className="text-xl text-gray-400 mb-4">@{user.username || 'unknown'}</p>
            </div>
            <button
              onClick={onEdit}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </button>
          </div>
          
          {user.bio && (
            <p className="text-gray-300 mb-4">{user.bio}</p>
          )}
          
          <div className="flex items-center gap-6 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>Joined {new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
            </div>
            
            {user.wallet_address && (
              <div className="flex items-center gap-2 text-cyan-400">
                <Wallet className="w-4 h-4" />
                <span>Wallet Connected</span>
              </div>
            )}
            
            {user.twitter_username && (
              <a
                href={`https://twitter.com/${user.twitter_username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-blue-400 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
                <span>@{user.twitter_username}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
