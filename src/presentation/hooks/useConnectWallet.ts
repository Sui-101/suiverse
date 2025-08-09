/**
 * Connect Wallet Hook
 * 
 * React hook for connecting wallets using clean architecture
 */

import { useState, useCallback } from 'react';
import { useService } from '../providers/DependencyProvider';
import { SERVICE_IDENTIFIERS } from '../../infrastructure/di/Container';
import { ConnectWalletUseCase, ConnectWalletRequest, ConnectWalletResponse } from '../../application/use-cases/user/ConnectWalletUseCase';
import { ApplicationError } from '../../application/errors/ApplicationError';

export interface UseConnectWalletState {
  loading: boolean;
  error: ApplicationError | null;
  data: ConnectWalletResponse | null;
}

export interface UseConnectWalletResult extends UseConnectWalletState {
  connectWallet: (request: ConnectWalletRequest) => Promise<void>;
  reset: () => void;
}

export function useConnectWallet(): UseConnectWalletResult {
  const connectWalletUseCase = useService<ConnectWalletUseCase>(SERVICE_IDENTIFIERS.CONNECT_WALLET_USE_CASE);
  
  const [state, setState] = useState<UseConnectWalletState>({
    loading: false,
    error: null,
    data: null
  });

  const connectWallet = useCallback(async (request: ConnectWalletRequest) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const result = await connectWalletUseCase.execute(request);
      setState({
        loading: false,
        error: null,
        data: result
      });
    } catch (error) {
      const appError = error instanceof ApplicationError 
        ? error 
        : new ApplicationError('UNKNOWN_ERROR', 'An unexpected error occurred');
        
      setState({
        loading: false,
        error: appError,
        data: null
      });
    }
  }, [connectWalletUseCase]);

  const reset = useCallback(() => {
    setState({
      loading: false,
      error: null,
      data: null
    });
  }, []);

  return {
    ...state,
    connectWallet,
    reset
  };
}