import { TAny } from '../../../types/common.js';

export interface ICacheRepository {
    connect(connectionDetails: TAny): Promise<void>;
    stats(): Promise<TAny>;
    get<T>(key: string): Promise<T | null>;
    set<T>(key: string, value: T, ttl: number): Promise<void>;
    delete(key: string): Promise<void>;
    disconnect(): Promise<void>;
}