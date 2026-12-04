import { TAny } from '../../types/common.js';
import { ICacheRepository } from './interfaces/cacheRepo.js';
import { RedisCacheRepository } from './RedisCacheRepo.js';

class CacheService implements ICacheRepository {
    private cacheRepo: RedisCacheRepository;

    constructor() {
        this.cacheRepo = new RedisCacheRepository();
    }

    async connect(connectionDetails: TAny): Promise<void> {
        return this.cacheRepo.connect(connectionDetails);
    }

    async stats(): Promise<TAny> {
        return this.cacheRepo.stats();
    }

    async get<T>(key: string): Promise<T | null> {
        return this.cacheRepo.get<T>(key);
    }

    async set<T>(key: string, value: T, ttl: number): Promise<void> {
        await this.cacheRepo.set<T>(key, value, ttl);
    }

    async delete(key: string): Promise<void> {
        await this.cacheRepo.delete(key);
    }

    async disconnect(): Promise<void> {
        await this.cacheRepo.disconnect();
    }

    async clearAll(): Promise<void> {
        await this.cacheRepo.clearAll();
    }

    async ttl(key: string): Promise<number> {
        return this.cacheRepo.ttl(key);
    }

    async expire(key: string, seconds: number): Promise<void> {
        await this.cacheRepo.expire(key, seconds);
    }
};

export const cacheService = new CacheService();