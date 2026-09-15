enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: any;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development';

  private log(level: LogLevel, message: string, data?: any): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
    };

    const logOutput = `[${entry.timestamp}] [${entry.level}] ${entry.message}`;

    switch (level) {
      case LogLevel.DEBUG:
        if (this.isDevelopment) console.debug(logOutput, data);
        break;
      case LogLevel.INFO:
        console.log(logOutput, data);
        break;
      case LogLevel.WARN:
        console.warn(logOutput, data);
        break;
      case LogLevel.ERROR:
        console.error(logOutput, data);
        break;
    }
  }

  debug(message: string, data?: any): void {
    this.log(LogLevel.DEBUG, message, data);
  }

  info(message: string, data?: any): void {
    this.log(LogLevel.INFO, message, data);
  }

  warn(message: string, data?: any): void {
    this.log(LogLevel.WARN, message, data);
  }

  error(message: string, data?: any): void {
    this.log(LogLevel.ERROR, message, data);
  }
}

export default new Logger();
