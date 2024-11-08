import Redis from 'ioredis';
import chalk from 'chalk';
const { red, blue, green, yellow } = chalk;

class RedisStreamListener {
    static redisConnections = {};
    static redisConnectionsStreamCount = {};

    constructor(redisConfig, inputStream, groupName, consumerName) {
        this.REDIS_CONFIG = redisConfig;
        this.stream = inputStream;
        this.group = groupName;
        this.consumer = consumerName;
    }
    initRedis() {
        return new Promise((resolve, reject) => {
            // RedisStreamListener.redisConnectionsStreamCount[this.REDIS_CONFIG.host] = RedisStreamListener.redisConnectionsStreamCount[this.REDIS_CONFIG.host] || 0;
            // if (!RedisStreamListener.redisConnections[this.REDIS_CONFIG.host]
            //     || RedisStreamListener.redisConnectionsStreamCount[this.REDIS_CONFIG.host] >= 6) {
            // initialize redis client
            this.client = new Redis(this.REDIS_CONFIG);
            // fired when redis is connected successfully
            this.client.on('connect', () => {
                console.log(green('New ioredis listener client created'), this.stream);
                resolve();
            });
            // fired when there is any error related to this redis client
            this.client.on('error', (err) => {
                console.error(err);
                reject(err);
            });
            // } else {
            //     this.client = RedisStreamListener.redisConnections[this.REDIS_CONFIG.host]
            //     RedisStreamListener.redisConnectionsStreamCount[this.REDIS_CONFIG.host] = RedisStreamListener.redisConnectionsStreamCount[this.REDIS_CONFIG.host] + 1;
            //     resolve();
            // }

        })
    };

    async createConsumerGroup() {
        try {
            await this.client.xgroup('CREATE', this.stream, this.group, '$', 'MKSTREAM');
            console.log(`Created Consumer Group ${this.group} on stream ${this.stream}`);
        } catch (err) {
            console.error(yellow(`Tried to create a consumer-group named ${this.group} on stream ${this.stream}`));
            console.error(yellow(err.message));
        }
    };

    async disconnect() {
        this.client.disconnect();
        this.client = null;
    }


    async readConsumerGroup() {
        try {
            // console.log(green(`Listening for new message! stream name : ${this.stream}`));
            let resp = await this.client.xreadgroup("BLOCK", 0, "GROUP", this.group, this.consumer, "COUNT", 1, "STREAMS", this.stream, ">");
            return resp;
        } catch (err) {
            console.log(red(`Tried to read message from stream ${this.stream} As consumer ${this.consumer} of consumer-group ${this.group}`));
            console.log(red(err.message));
            throw err;
        }
    };

    async extractMessage(messages) {
        return await JSON.parse(messages[messages.length - 1][1][1]);
    };

    async consume(callback) {
        if (!this.client) return;
        try {
            const results = await this.readConsumerGroup();
            if (results) {
                const [key, messages] = results[0];
                const getData = await this.extractMessage(messages);
                callback(getData);
                const messageId = messages[0][0];
                if (this.client)
                    await this.client.multi()
                        .xack(this.stream, this.group, messageId)
                        .xdel(this.stream, messageId)
                        .exec();
                //console.log("done clear - "+messageId)
            } else {
                await this.waitSec(1);
            }

        } catch (error) {
            console.error(error);
            await this.waitSec(1);
        }
        if (this.client)
            this.consume(callback);
    }

    waitSec(secs) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                resolve();
            }, secs * 100);
        });
    }
};

export default RedisStreamListener;
