import { Injectable, LoggerService, LogLevel } from "@nestjs/common";
import pino from "pino";

@Injectable()
export class AppLoggerService implements LoggerService {
  private readonly logger;

  constructor(context?: string) {
    this.logger = pino({
      name: context || "App",
      transport:
        process.env.NODE_ENV !== "production"
          ? {
              target: "pino-pretty",
              options: {
                colorize: true,
                translateTime: "HH:MM:ss",
                ignore: "pid,hostname",
              },
            }
          : undefined,
      level: process.env.LOG_LEVEL || "info",
    });
  }

  log(message: string, meta?: Record<string, any>) {
    this.logger.info(meta || {}, message);
  }

  error(message: string, trace?: string, meta?: Record<string, any>) {
    this.logger.error({ trace, ...meta }, message);
  }

  warn(message: string, meta?: Record<string, any>) {
    this.logger.warn(meta || {}, message);
  }

  debug(message: string, meta?: Record<string, any>) {
    this.logger.debug(meta || {}, message);
  }
}
