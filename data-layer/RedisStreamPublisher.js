import Redis from 'ioredis';
import chalk from 'chalk';
import environment from '../config/environment.js';
const { red, blue, green, yellow } = chalk;

class RedisStreamPublisher {
    constructor(redisConfig, outStream) {
        this.REDIS_CONFIG = redisConfig;
        this.outStream = outStream;
    }

    initRedis() {
        return new Promise((resolve, reject) => {
            // initialize redis client
            this.client = new Redis(this.REDIS_CONFIG);
            this.redis = new Redis(environment.REDIS_CONFIG);
            // fired when redis is connected successfully
            this.client.on('connect', () => {
                console.log(green('New ioredis publisher client created'), this.outStream);
                resolve();
            });
            // fired when there is any error related to this redis client
            this.client.on('error', (err) => {
                console.error(err);
                reject(err);
            });
        })
    }

    async getOutStream(dynamicOutStream, tableId) {
        let dedicatedStreams = ['processor-to-table-manager'];
        let newOutStream = this.outStream;
        if (dynamicOutStream) {
            newOutStream = dynamicOutStream;
        }
        if (tableId && dedicatedStreams.indexOf(newOutStream) >= 0) {
            var minRegisteredProcessor = await this.redis.get('processor-of-processor-to-table-manager-' + tableId);
            return newOutStream + '-' + minRegisteredProcessor;
        } else {
            return newOutStream;
        }
    }

    async addToStream(data) {
        try {
            let outStream = await this.getOutStream(null, data.eventData ? data.eventData.tableId : null);
            await this.client.xadd(outStream, "*", "data", JSON.stringify(data));
            //  console.log(green(`Message added to the stream ${this.outStream}`));
        } catch (err) {
            console.log(red(`Tried to add message to stream ${this.outStream}`));
            throw err;
        }
    }

    async addToDynamicStream(outStream, data) {
        try {
            let newOutStream = await this.getOutStream(outStream, data.eventData ? data.eventData.tableId : null);
            await this.client.xadd(newOutStream, "*", "data", JSON.stringify(data));
            //  console.log(green(`Message added to the stream ${outStream}`));
        } catch (err) {
            console.log(red(`Tried to add message to stream ${outStream}`));
            throw err;
        }
    }
}

export default RedisStreamPublisher;
