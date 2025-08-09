'use client';

import { ConnectModal, useCurrentAccount } from '@mysten/dapp-kit';
import { useEffect, useState } from 'react';

interface WalletModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WalletModal({ open, onOpenChange }: WalletModalProps) {
  const currentAccount = useCurrentAccount();
  
  useEffect(() => {
    if (currentAccount) {
      onOpenChange(false);
    }
  }, [currentAccount, onOpenChange]);

  return (
    <ConnectModal
      open={open}
      onOpenChange={onOpenChange}
      
    />
  );
}