import { Module, Global } from '@nestjs/common';
import Redis from 'ioredis';
import config from '@/config';

@Global()
@Module({
  providers: [
    {
      provide: 'RedisClient',
      useFactory: () => {
        const redisUrl = config.REDIS_URL;
        return new Redis(redisUrl, {
          maxRetriesPerRequest: 3,
          lazyConnect: false,
        });
      },
    },
  ],
  exports: ['RedisClient'],
})
export class RedisModule {}