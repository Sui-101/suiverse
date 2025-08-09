'use client';

import { createContext, useContext, ReactNode } from 'react';
import { 
  createNetworkConfig, 
  SuiClientProvider, 
  WalletProvider,
  ConnectButton,
  useCurrentAccount,
  useCurrentWallet,
  useDisconnectWallet,
  useWallets,
  useSuiClient
} from '@mysten/dapp-kit';
import { getFullnodeUrl } from '@mysten/sui/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@mysten/dapp-kit/dist/index.css';

// Create network configuration
const { networkConfig } = createNetworkConfig({
  localnet: { url: getFullnodeUrl('localnet') },
  devnet: { url: getFullnodeUrl('devnet') },
  testnet: { url: getFullnodeUrl('testnet') },
  mainnet: { url: getFullnodeUrl('mainnet') },
});

// Create a query client for React Query
const queryClient = new QueryClient();

interface WalletContextValue {
  isConnected: boolean;
  currentAccount: ReturnType<typeof useCurrentAccount>;
  currentWallet: ReturnType<typeof useCurrentWallet>;
  disconnect: () => void;
  wallets: ReturnType<typeof useWallets>;
  suiClient: ReturnType<typeof useSuiClient>;
}

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

// Inner component that uses the hooks
function WalletContextProviderInner({ children }: { children: ReactNode }) {
  const currentAccount = useCurrentAccount();
  const currentWallet = useCurrentWallet();
  const { mutate: disconnect } = useDisconnectWallet();
  const wallets = useWallets();
  const suiClient = useSuiClient();

  const value: WalletContextValue = {
    isConnected: !!currentAccount,
    currentAccount,
    currentWallet,
    disconnect: () => disconnect(),
    wallets,
    suiClient,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

// Main provider component
export function SuiWalletProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={networkConfig} defaultNetwork="mainnet">
        <WalletProvider 
          autoConnect={true}
          slushWallet={{
            name: 'SuiVerse',
          }}
        >
          <WalletContextProviderInner>
            {children}
          </WalletContextProviderInner>
        </WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  );
}

// Hook to use wallet context
export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a SuiWalletProvider');
  }
  return context;
}

// Export the ConnectButton for easy use
export { ConnectButton as SuiConnectButton };