/**
 * Application Configuration
 * 
 * Centralized configuration management
 */

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
}

export interface AuthConfig {
  jwtSecret: string;
  jwtExpiresIn: string;
  refreshTokenExpiresIn: string;
}

export interface WalletConfig {
  suiRpcUrl: string;
  networkType: 'mainnet' | 'testnet' | 'devnet';
}

// Base URL for the backend API. Prefer the `NEXT_PUBLIC_BACKEND_URL` so it can
// be configured at runtime for both client and server code. Fallback to
// `BACKEND_URL` or localhost for local development.
export const BACKEND_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ??
  process.env.BACKEND_URL ??
  'http://localhost:8080';

// URL where this Next.js app is hosted. Used by NextAuth. Supports overriding
// via `NEXT_PUBLIC_APP_URL` for consistency with client side code.
export const APP_BASE_URL =
  process.env.NEXTAUTH_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  'http://localhost:3001';

// Comma separated list of admin emails. Allow overriding via env so deployments
// can easily manage the list.
export const ADMIN_EMAILS =
  process.env.NEXT_PUBLIC_ADMIN_EMAILS ??
  'contact@suiverse.org';

export class AppConfig {
  public readonly environment: string;
  public readonly port: number;
  public readonly apiBaseUrl: string;
  public readonly frontendUrl: string;
  public readonly isDevelopment: boolean;
  public readonly isProduction: boolean;

  // Database configuration
  public readonly database: DatabaseConfig;

  // Authentication configuration
  public readonly auth: AuthConfig;

  // Wallet configuration
  public readonly wallet: WalletConfig;

  // Feature flags
  public readonly features: {
    enableWalletConnect: boolean;
    enableAnalytics: boolean;
    enableLogging: boolean;
    enableCaching: boolean;
  };

  constructor() {
    this.environment = process.env.NODE_ENV || 'development';
    this.port = parseInt(process.env.PORT || '3000', 10);
    this.apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';
    this.frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000';
    this.isDevelopment = this.environment === 'development';
    this.isProduction = this.environment === 'production';

    this.database = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      database: process.env.DB_NAME || 'suiverse',
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'password'
    };

    this.auth = {
      jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
      jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
      refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d'
    };

    this.wallet = {
      suiRpcUrl: process.env.NEXT_PUBLIC_SUI_RPC_URL || 'https://rpc-mainnet.suiscan.xyz:443',
      networkType: (process.env.NEXT_PUBLIC_SUI_NETWORK || 'mainnet') as 'mainnet' | 'testnet' | 'devnet'
    };

    this.features = {
      enableWalletConnect: process.env.NEXT_PUBLIC_ENABLE_WALLET_CONNECT === 'true',
      enableAnalytics: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true',
      enableLogging: process.env.ENABLE_LOGGING !== 'false',
      enableCaching: process.env.ENABLE_CACHING !== 'false'
    };

    this.validate();
  }

  private validate(): void {
    if (!this.apiBaseUrl) {
      throw new Error('API_BASE_URL is required');
    }

    if (!this.frontendUrl) {
      throw new Error('FRONTEND_URL is required');
    }

    if (this.isProduction && this.auth.jwtSecret === 'your-secret-key') {
      throw new Error('JWT_SECRET must be set in production');
    }

    if (this.port < 1 || this.port > 65535) {
      throw new Error('PORT must be between 1 and 65535');
    }
  }

  public getLogLevel(): 'debug' | 'info' | 'warn' | 'error' {
    if (this.isDevelopment) {
      return 'debug';
    }
    return 'info';
  }

  public getMaxRetries(): number {
    return this.isProduction ? 3 : 1;
  }

  public getRequestTimeout(): number {
    return this.isProduction ? 30000 : 10000; // 30s in prod, 10s in dev
  }
}