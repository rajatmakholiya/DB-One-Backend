import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import Redis, { Redis as RedisClient } from "ioredis";

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly client!: RedisClient;
  private readonly logger = new Logger(RedisService.name);

  constructor() {
    if (process.env.REDIS_URL) {
      this.client = new RedisClient(process.env.REDIS_URL);
      this.client.on("connect", () => this.logger.log("Connected to Redis"));
      this.client.on("error", (err) =>
        this.logger.error(`Redis error: ${err.message}`)
      );
    } else {
      this.logger.warn("Redis URL not set — RedisService disabled");
    }
  }

  getClient(): RedisClient {
    return this.client;
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (ttl) await this.client.set(key, value, "EX", ttl);
    else await this.client.set(key, value);
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async del(key: string): Promise<number> {
    return this.client.del(key);
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client && this.client.status !== "end") {
      await this.client.quit();
    }
  }
}
