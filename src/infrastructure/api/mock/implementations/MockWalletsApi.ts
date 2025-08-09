/**
 * Mock implementation of WalletsApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import {
  WalletsApi,
  WalletsApiInterface,
} from '../../generated';
import {
  DtoStandardResponse,
  DtoValidateWalletResponse,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';

export class MockWalletsApi extends MockApiBase implements WalletsApiInterface {
  private connectedWallets: Map<string, any> = new Map();

  public async v1WalletsBalanceGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<any> {
    return this.createResponse({
      data: {
        balance: '1000000000', // 1 SUI in lamports
        formatted: '1.0',
        symbol: 'SUI',
      },
      success: true,
    });
  }

  public async v1WalletsConnectPost(
    request: any,
    options?: AxiosRequestConfig
  ): AxiosPromise<{ [key: string]: any; }> {
    // Simulate wallet connection
    const walletData = {
      address: request.address,
      network: request.network,
      chain_id: request.chain_id,
      connected_at: new Date().toISOString(),
      wallet_type: request.wallet_type || 'unknown',
      provider: request.provider,
    };

    this.connectedWallets.set(request.address, walletData);

    return this.createResponse({
      data: {
        wallet_address: request.address,
        network: request.network,
        connected: true,
        message: 'Wallet connected successfully',
      },
      success: true,
    });
  }

  public async v1WalletsDisconnectDelete(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    // Clear all connected wallets for this user
    this.connectedWallets.clear();

    return this.createResponse({
      success: true,
      message: 'Wallet disconnected successfully',
    });
  }

  public async v1WalletsMeGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    // Return current user's wallet info
    const wallets = Array.from(this.connectedWallets.values());
    const primaryWallet = wallets[0];

    return this.createResponse({
      data: primaryWallet || null,
      success: true,
      message: primaryWallet ? 'Wallet info retrieved' : 'No wallet connected',
    });
  }

  public async v1WalletsNetworksGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<any> {
    const configs: Record<string, any> = {
      sui: {
        network: 'sui',
        chain_id: null,
        rpc_url: 'https://fullnode.mainnet.sui.io',
        explorer_url: 'https://suiscan.xyz/mainnet',
        native_token: {
          symbol: 'SUI',
          decimals: 9,
        },
      },
      ethereum: {
        network: 'ethereum',
        chain_id: 1,
        rpc_url: 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY',
        explorer_url: 'https://etherscan.io',
        native_token: {
          symbol: 'ETH',
          decimals: 18,
        },
      },
      bsc: {
        network: 'bsc',
        chain_id: 56,
        rpc_url: 'https://bsc-dataseed.binance.org',
        explorer_url: 'https://bscscan.com',
        native_token: {
          symbol: 'BNB',
          decimals: 18,
        },
      },
      polygon: {
        network: 'polygon',
        chain_id: 137,
        rpc_url: 'https://polygon-rpc.com',
        explorer_url: 'https://polygonscan.com',
        native_token: {
          symbol: 'MATIC',
          decimals: 18,
        },
      },
      avalanche: {
        network: 'avalanche',
        chain_id: 43114,
        rpc_url: 'https://api.avax.network/ext/bc/C/rpc',
        explorer_url: 'https://snowtrace.io',
        native_token: {
          symbol: 'AVAX',
          decimals: 18,
        },
      },
    };

    return this.createResponse(configs);
  }

  public async v1WalletsTransactionsGet(
    page?: number,
    perPage?: number,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    // Mock transaction history
    const transactions = [
      {
        hash: '0x123...',
        from: '0xabc...',
        to: '0xdef...',
        value: '100000000',
        timestamp: new Date().toISOString(),
        status: 'success',
      },
    ];

    return this.createResponse({
      data: transactions,
      meta: {
        page: page || 1,
        per_page: perPage || 10,
        total: 1,
      },
      success: true,
    });
  }

  public async v1WalletsValidatePost(
    request: any,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoValidateWalletResponse> {
    // Mock validation - in real implementation, this would verify the signature
    const isValid = request.signature && request.signature.length > 0;

    return this.createResponse({
      valid: isValid,
      address: request.address,
      network: request.network,
      message: isValid ? 'Wallet validation successful' : 'Invalid signature',
    });
  }
}