import Redis from 'ioredis';
import environment from '../config/environment.js';
import logger from './loggerUtil.js';

class RedisUtil {
    constructor() {
        //LOCAL_DEBUG
        this.redisClient = new Redis(environment.REDIS_CONFIG);

        //REMOTE SERVER
        // this.redisClient = new Redis(environment.REDIS_CONFIG);
    }

    async getData(key) {
        try {
            const result = await this.redisClient.get(key);
            return result;
        } catch (error) {
            logger.error(error);
            return { error: "Can't get data" };
        }
    }
    async setData(key, value) {
        try {
            const result = await this.redisClient.set(key, value);
            return result;
        } catch (error) {
            logger.error(error);
            return { error: "Can't set data" };
        }
    }

}

const redisUtil = new RedisUtil();
export default redisUtil;