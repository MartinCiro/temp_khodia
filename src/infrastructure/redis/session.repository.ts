import { Injectable, Inject } from '@nestjs/common';
import { SessionRepositoryPort, SessionData } from '@core/auth/ports/session-repository.port';

@Injectable()
export class SessionRepository implements SessionRepositoryPort {
  constructor(
    @Inject('RedisClient') private readonly redis: any, // Tu cliente de Redis (ioredis)
  ) {}

  private generateSessionKey(userId: string): string {
    return `session:user:${userId}`;
  }

  async createSession(userId: string, data: SessionData, ttlSeconds: number): Promise<void> {
    const key = this.generateSessionKey(userId);
    await this.redis.set(key, JSON.stringify(data), 'EX', ttlSeconds);
  }

  async sessionExists(userId: string): Promise<boolean> {
    const key = this.generateSessionKey(userId);
    const exists = await this.redis.exists(key);
    return exists === 1;
  }

  async getSessionTTL(userId: string): Promise<number> {
    const key = this.generateSessionKey(userId);
    const ttl = await this.redis.ttl(key);
    return ttl > 0 ? ttl : 0;
  }

  async refreshSessionTTL(userId: string, ttlSeconds: number): Promise<void> {
    const key = this.generateSessionKey(userId);
    await this.redis.expire(key, ttlSeconds);
  }

  async deleteSession(userId: string): Promise<void> {
    const key = this.generateSessionKey(userId);
    await this.redis.del(key);
  }
}