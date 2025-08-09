# Application Ports

This directory contains the application ports following the hexagonal architecture pattern.

## Structure

### Output Ports (`/output`)
Contains interfaces for external services that the application depends on:
- `IAuthService` - Authentication service interface
- `IBookmarkService` - Bookmark service interface  
- `IEventDispatcher` - Event dispatcher interface
- `IUserPreferencesService` - User preferences service interface
- `IWalletService` - Wallet service interface

These interfaces define the contracts that must be implemented by the infrastructure layer.

## Usage

Import all output ports:
```typescript
import { IAuthService, IBookmarkService } from '@/application/ports/output';
```

Or import the entire ports module:
```typescript
import * as Ports from '@/application/ports';
```