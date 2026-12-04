import { Redis } from 'ioredis';
import { TAny } from '../../types/common.js';
import { ICacheRepository } from './interfaces/cacheRepo.js';
import { processConfig } from '../../plugin/config.js';
import { appLogger } from '../../logger.js';

export class RedisCacheRepository implements ICacheRepository {
    private redis!: Redis;
    private isConnected = false;
    private REDIS_RETRY_IN_MILLISECONDS = Number(processConfig.REDIS_RETRY_IN_MILLISECONDS);

    constructor() {}

    private calculateCacheHitRadio(data: Record<string, string>) {
        const hits = parseInt(data['keyspace_hits'], 10);
        const misses = parseInt(data['keyspace_misses'], 10);
        return hits + misses > 0 ? (hits / (hits + misses)).toFixed(2) : 'N/A';
    }

    private parseRedisInfo(info: string) {
        const lines = info.split('\n');
        const data: Record<string, string> = {};

        for(const line of lines) {
            if(line && !line.startsWith('#')) {
                const [key, value] = line.split(':');
                if(key && value) {
                    data[key.trim()] = value.trim();
                }
            }
        }

        return {
            server: {
                redisVersion: data['redis_version'],
                uptimeDays: data['uptime_in_days'],
                os: data['os'],
                mode: data['redis_mode']
            },
            connections: {
                connectedClients: parseInt(data['connected_clients'], 10),
                blockedClients: parseInt(data['blocked_clients'], 10),
                totalConnectionsReceived: parseInt(data['total_connections_received'], 10)
            },
            memory: {
                usedMemory: data['user_memory'],
                peakMemory: data['used_memory_peak'],
                fradmentationRadio: parseFloat(data['mem_fragmentation_ratio'])
            },
            performance: {
                totalCommandsProcessed: parseInt(data['total_commands_processed'], 10),
                opsPerSec: parseInt(data['instantaneous_ops_per_sec'], 10),
                cacheHitRatio: this.calculateCacheHitRadio(data)
            },
            persistence: {
                rdbChangesSinceLastSave: parseInt(data['rdb_changes_since_last_save'], 10),
                aofEnabled: data['aof_enabled'] === '1'
            },
            cpu: {
                usedCpuSys: parseFloat(data['used_cpu_sys']),
                usedCpuUser: parseFloat(data['used_cpu_user'])
            }
        };
    }

    async connect(connectionDetails: TAny): Promise<void> {
        appLogger.info(connectionDetails, 'Creating connection to redit with following connectionDetails.');
        const { host, port, password } = connectionDetails;
        this.redis = new Redis({
            host: host,
            port: port,
            password: password,
            enableOfflineQueue: true,
            retryStrategy: () => this.REDIS_RETRY_IN_MILLISECONDS,
            connectTimeout: 30000
        });

        this.redis.on('connect', async () => {
            appLogger.info('Redis Connected.');
            this.isConnected = true;
        });

        this.redis.on('error', (err) => {
            appLogger.error(err, 'Redis connection error.');
            this.isConnected = false;
        });

        this.redis.on('end', (err: TAny) => {
            appLogger.error(err, 'Redis connection lost.');
        });

        try {
            await this.redis.ping();
            this.isConnected = true;
        } catch(error) {
            appLogger.warn(error, 'Redis is unavailable, falling abck to database.');
            this.isConnected = false;
        }
    }

    async stats(): Promise<TAny> {
        if(!this.isConnected) return null;

        const info = await this.redis?.info();
        const stats = this.parseRedisInfo(info);

        return stats;
    }

    async get<T>(key: string): Promise<T | null> {
        if(!this.isConnected) return null;

        const data = await this.redis.get(key);
        return data ? JSON.parse(data) : null;
    }

    async set<T>(key: string, value: T, ttl: number): Promise<void> {
        if(!this.isConnected) return;
        await this.redis.set(key, JSON.stringify(value), 'EX', ttl);
    }

    async delete(key: string): Promise<void> {
        if(!this.isConnected) return;
        await this.redis.del(key);
    }

    async disconnect(): Promise<void> {
        if(!this.isConnected) return;
        await this.redis.quit();
    }

    async clearAll(): Promise<void> {
        if(!this.isConnected) return;
        await this.redis.flushall();
    }

    async ttl(key: string): Promise<number> {
        if(!this.isConnected) return 0;
        return this.redis.ttl(key);
    }

    async expire(key: string, seconds: number): Promise<void> {
        if(!this.isConnected) return;
        await this.redis.expire(key, seconds);
    }
}