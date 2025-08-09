'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@/contexts/WalletContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, Copy, Check, ExternalLink, LogOut, ChevronDown } from 'lucide-react';
import { useCleanAuth } from '@/src/presentation/hooks/useCleanAuth';
import { walletsApi } from '@/src/infrastructure/api';
import { toast } from '@/src/presentation/utils/toast';
import { WalletModal } from './WalletModal';

interface WalletConnectProps {
  onConnect?: (address: string) => void;
  showInProfile?: boolean;
}

export function WalletConnect({ onConnect, showInProfile = false }: WalletConnectProps) {
  const { isConnected, currentAccount, currentWallet, disconnect } = useWallet();
  const { auth } = useCleanAuth();
  // Remove apiClient as we'll use the API directly
  const [copied, setCopied] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [hasAttemptedUpdate, setHasAttemptedUpdate] = useState(false);

  // Update backend when wallet is connected
  useEffect(() => {
    if (isConnected && currentAccount?.address && currentWallet && auth?.user && !hasAttemptedUpdate) {
      updateWalletAddress(currentAccount.address);
    }
  }, [isConnected, currentAccount?.address, currentWallet, auth?.user, hasAttemptedUpdate]);

  // Reset attempt flag when wallet disconnects
  useEffect(() => {
    if (!isConnected) {
      setHasAttemptedUpdate(false);
    }
  }, [isConnected]);

  const updateWalletAddress = async (address: string) => {
    if (isUpdating || !currentWallet) return;
    
    setIsUpdating(true);
    setHasAttemptedUpdate(true); // Mark that we've attempted to update
    try {
      // Generate a message to sign for wallet verification
      const message = `Connect wallet ${address} to SuiVerse at ${new Date().toISOString()}`;
      
      // Sign message with the wallet
      let signature = '';
      let publicKey = '';
      
      try {
        // Debug: Log wallet object structure
        console.log('Current wallet:', currentWallet);
        console.log('Wallet features:', currentWallet?.features);
        
        // Check if wallet has features object
        if (!currentWallet.features) {
          console.warn('Wallet features not available, using fallback signature');
          // Use a temporary signature for testing
          signature = btoa(`unsigned:${address}:${new Date().toISOString()}`);
          publicKey = currentAccount?.publicKey || '';
        } else {
          // Check if the wallet supports personal message signing
          const signPersonalMessageFeature = currentWallet.features['sui:signPersonalMessage'];
          const signMessageFeature = currentWallet.features['sui:signMessage'];
          
          if (signPersonalMessageFeature) {
          // Use personal message signing (preferred for authentication)
          const encoder = new TextEncoder();
          const messageBytes = encoder.encode(message);
          
          const signResult = await signPersonalMessageFeature.signPersonalMessage({
            message: messageBytes,
            account: currentAccount!,
          });
          
          // The signature is already in bytes, convert to base64
          signature = btoa(String.fromCharCode(...new Uint8Array(signResult.signature)));
          publicKey = currentAccount?.publicKey || '';
        } else if (signMessageFeature) {
          // Fallback to regular message signing
          const encoder = new TextEncoder();
          const messageBytes = encoder.encode(message);
          
          const signResult = await signMessageFeature.signMessage({
            message: messageBytes,
            account: currentAccount!,
          });
          
          // Convert signature to base64
          signature = btoa(String.fromCharCode(...new Uint8Array(signResult.signature)));
          publicKey = currentAccount?.publicKey || '';
        } else {
          // For now, skip signature if wallet doesn't support it
          console.warn('Wallet does not support message signing, proceeding without signature');
          // Generate a temporary signature for testing
          // In production, you should handle this case properly
          signature = btoa(`unsigned:${address}:${new Date().toISOString()}`);
          publicKey = currentAccount?.publicKey || '';
          }
        }
      } catch (signError) {
        console.error('Error signing message:', signError);
        // For now, continue without proper signature
        console.warn('Continuing without proper signature for testing');
        signature = btoa(`error:${address}:${new Date().toISOString()}`);
        publicKey = currentAccount?.publicKey || '';
      }
      
      // Update user profile with wallet address
      const response = await walletsApi.v1WalletsConnectPost({
        request: {
          address: address,
          network: 'sui', // Use the network enum value
          message: message,
          signature: signature,
          // Optional fields
          provider: currentWallet?.name,
          public_key: publicKey,
          wallet_type: currentWallet?.name,
        }
      });
      
      if (response.data) {
        toast.success('Wallet connected successfully');
        onConnect?.(address);
      } else {
        toast.error('Failed to save wallet address');
      }
    } catch (error: any) {
      console.error('Error updating wallet address:', error);
      console.error('Error response:', error.response?.data);
      
      // Handle specific error cases
      if (error.response?.status === 401) {
        toast.error('Please login to connect your wallet');
      } else if (error.response?.status === 400) {
        // Log the exact error for debugging
        const errorData = error.response.data;
        if (errorData?.error?.message) {
          toast.error(errorData.error.message);
        } else if (errorData?.message) {
          toast.error(errorData.message);
        } else if (errorData?.error) {
          toast.error(typeof errorData.error === 'string' ? errorData.error : 'Invalid request');
        } else {
          toast.error('Invalid wallet connection request');
        }
      } else if (error.response?.data?.error?.message) {
        toast.error(error.response.data.error.message);
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to save wallet address');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      disconnect();
      
      // Clear wallet address from backend
      await walletsApi.v1WalletsDisconnectDelete();
      
      toast.success('Wallet disconnected');
      setShowDropdown(false);
    } catch (error: any) {
      console.error('Error disconnecting wallet:', error);
      
      // Still disconnect locally even if backend fails
      disconnect();
      
      if (error.response?.status === 401) {
        // User not authenticated, just clear local state
        return;
      }
      
      toast.error('Failed to update wallet status on server');
    }
  };

  const copyAddress = () => {
    if (currentAccount?.address) {
      navigator.clipboard.writeText(currentAccount.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Address copied to clipboard');
    }
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Custom styled connect button for when wallet is not connected
  if (!isConnected) {
    return (
      <>
        <div className={showInProfile ? 'w-full' : ''}>
          <button
            onClick={() => setShowModal(true)}
            className={`
              ${showInProfile ? 'w-full justify-center' : ''}
              ${showInProfile 
                ? 'flex items-center gap-2 px-3 py-2 text-sm font-medium bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/50 hover:border-cyan-500/50 rounded-lg transition-all duration-200 text-gray-300 hover:text-cyan-400 backdrop-blur-sm'
                : 'relative px-4 sm:px-5 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-full overflow-hidden group hover:from-blue-500 hover:to-purple-500 transition-all duration-200 shadow-sm hover:shadow-md'
              }
            `}
          >
            <span className={showInProfile ? '' : 'relative z-10 flex items-center gap-2'}>
              <Wallet className="w-4 h-4" />
              <span className={showInProfile ? 'Connect Wallet' : 'hidden sm:inline'}>
                {showInProfile ? 'Connect Wallet' : 'Connect Wallet'}
              </span>
              {!showInProfile && <span className="sm:hidden">Connect</span>}
            </span>
          </button>
        </div>
        <WalletModal open={showModal} onOpenChange={setShowModal} />
      </>
    );
  }

  // Connected wallet display - compact for navbar, detailed for profile
  if (showInProfile) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.15 }}
          className="w-full bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-lg p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-cyan-500/10 rounded-lg">
                <Wallet className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-200">{currentWallet?.name || 'Slush Wallet'}</p>
                <p className="text-xs text-gray-400">Connected</p>
              </div>
            </div>
            <button
              onClick={handleDisconnect}
              className="text-gray-400 hover:text-red-400 p-2 hover:bg-red-500/10 rounded-lg transition-colors"
              title="Disconnect wallet"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">Address</span>
              <div className="flex items-center gap-2">
                <code className="text-sm text-cyan-400 font-mono">
                  {truncateAddress(currentAccount?.address || '')}
                </code>
                <button
                  onClick={copyAddress}
                  className="p-1 hover:bg-cyan-500/10 rounded transition-colors"
                  title="Copy address"
                >
                  {copied ? (
                    <Check className="w-3 h-3 text-green-400" />
                  ) : (
                    <Copy className="w-3 h-3 text-gray-400 hover:text-cyan-400" />
                  )}
                </button>
                <a
                  href={`https://suiscan.xyz/mainnet/account/${currentAccount?.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 hover:bg-cyan-500/10 rounded transition-colors"
                  title="View on explorer"
                >
                  <ExternalLink className="w-3 h-3 text-gray-400 hover:text-cyan-400" />
                </a>
              </div>
            </div>
            
            <details className="group">
              <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-300 transition-colors">
                Full Address
              </summary>
              <code className="text-xs text-gray-500 font-mono block mt-2 p-2 bg-slate-900/50 rounded border border-slate-700/50 break-all">
                {currentAccount?.address}
              </code>
            </details>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // Compact navbar version
  return (
    <AnimatePresence mode="wait">
      <div className="relative">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/50 hover:border-cyan-500/50 rounded-lg transition-all duration-200 text-gray-300 hover:text-cyan-400 backdrop-blur-sm"
        >
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <Wallet className="w-4 h-4" />
          <span className="hidden sm:inline">{truncateAddress(currentAccount?.address || '')}</span>
          <ChevronDown className={`w-3 h-3 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
        </button>

        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-72 bg-slate-800/95 backdrop-blur-xl border border-slate-700/50 rounded-lg shadow-xl p-3 z-50"
            onMouseLeave={() => setShowDropdown(false)}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-cyan-500/10 rounded">
                  <Wallet className="w-3 h-3 text-cyan-400" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-200">{currentWallet?.name || 'Slush Wallet'}</p>
                  <p className="text-xs text-green-400">Connected</p>
                </div>
              </div>
              <button
                onClick={handleDisconnect}
                className="text-gray-400 hover:text-red-400 p-1 hover:bg-red-500/10 rounded transition-colors"
                title="Disconnect wallet"
              >
                <LogOut className="w-3 h-3" />
              </button>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Address</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={copyAddress}
                    className="p-1 hover:bg-cyan-500/10 rounded transition-colors"
                    title="Copy address"
                  >
                    {copied ? (
                      <Check className="w-3 h-3 text-green-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-gray-400 hover:text-cyan-400" />
                    )}
                  </button>
                  <a
                    href={`https://suiscan.xyz/mainnet/account/${currentAccount?.address}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 hover:bg-cyan-500/10 rounded transition-colors"
                    title="View on explorer"
                  >
                    <ExternalLink className="w-3 h-3 text-gray-400 hover:text-cyan-400" />
                  </a>
                </div>
              </div>
              <code className="text-xs text-cyan-400 font-mono block p-2 bg-slate-900/50 rounded border border-slate-700/50 break-all">
                {currentAccount?.address}
              </code>
            </div>
          </motion.div>
        )}
      </div>
    </AnimatePresence>
  );
}