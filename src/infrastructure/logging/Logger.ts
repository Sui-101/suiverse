/**
 * Logger Implementation
 * 
 * Centralized logging service with different levels and outputs
 */

export interface LogLevel {
  level: number;
  name: string;
}

export const LOG_LEVELS = {
  DEBUG: { level: 0, name: 'DEBUG' },
  INFO: { level: 1, name: 'INFO' },
  WARN: { level: 2, name: 'WARN' },
  ERROR: { level: 3, name: 'ERROR' }
} as const;

export interface LogEntry {
  timestamp: string;
  level: string;
  message: string;
  data?: any;
  error?: any;
  context?: string;
}

export interface ILogTransport {
  log(entry: LogEntry): void;
}

export class ConsoleTransport implements ILogTransport {
  public log(entry: LogEntry): void {
    const { timestamp, level, message, data, error } = entry;
    const logMessage = `[${timestamp}] ${level}: ${message}`;
    
    switch (level) {
      case 'DEBUG':
        console.debug(logMessage, data);
        break;
      case 'INFO':
        console.info(logMessage, data);
        break;
      case 'WARN':
        console.warn(logMessage, data);
        break;
      case 'ERROR':
        console.error(logMessage, data, error);
        break;
      default:
        console.log(logMessage, data);
    }
  }
}

export class Logger {
  private transports: ILogTransport[] = [];
  private minimumLevel: LogLevel = LOG_LEVELS.INFO;
  private context?: string;

  constructor(context?: string) {
    this.context = context;
    this.addTransport(new ConsoleTransport());
  }

  public setMinimumLevel(level: LogLevel): void {
    this.minimumLevel = level;
  }

  public addTransport(transport: ILogTransport): void {
    this.transports.push(transport);
  }

  public createChild(context: string): Logger {
    const child = new Logger(context);
    child.minimumLevel = this.minimumLevel;
    child.transports = [...this.transports];
    return child;
  }

  public debug(message: string, data?: any): void {
    this.log(LOG_LEVELS.DEBUG, message, data);
  }

  public info(message: string, data?: any): void {
    this.log(LOG_LEVELS.INFO, message, data);
  }

  public warn(message: string, data?: any): void {
    this.log(LOG_LEVELS.WARN, message, data);
  }

  public error(message: string, error?: any, data?: any): void {
    this.log(LOG_LEVELS.ERROR, message, data, error);
  }

  private log(level: LogLevel, message: string, data?: any, error?: any): void {
    if (level.level < this.minimumLevel.level) {
      return;
    }

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level: level.name,
      message,
      data,
      error,
      context: this.context
    };

    for (const transport of this.transports) {
      try {
        transport.log(entry);
      } catch (transportError) {
        // Don't let transport errors break the application
        console.error('Logger transport error:', transportError);
      }
    }
  }
}