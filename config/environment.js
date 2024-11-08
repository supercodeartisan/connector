//const cryptoUtil = require('../util/cryptUtil');

//PROD, UAT, LOCAL
//Point to PROD only in the production environment.
const environmentName = "LOCAL";
import { v4 as uuid } from "uuid";
import dotenv from 'dotenv';

dotenv.config();

class Environment {
    constructor() {
        if (environmentName === 'LOCAL') {
        this.LOG_FILE_PATH = "logs/";
        this.SERVICE_NAME = "Poker Tournament Service";
        this.SERVICE_MESSAGE = "Poker Tournament Service";
        this.SERVICE_VERSION = "1.0.0";
        this.STRINGIFY_OBJECTS = true;
        this.DEBUG = true;
        this.SERVER_PORT = 4000;//process.env.SERVER_PORT;
        this.SERVER_REQUEST_TIMEOUT = process.env.SERVER_REQUEST_TIMEOUT;
        this.REDIS_CONFIG = {

            host: process.env.REDIS_HOST || "172.20.30.206",
            port: process.env.REDIS_PORT || 6379,
            password: process.env.REDIS_PASSWORD || "",
            requestsTimeout: 25000
        };

        this.REDIS_CONFIG_2 = {

           host: process.env.REDIS_HOST || "172.20.30.206",
            port: process.env.REDIS_PORT || 6379,
            password: process.env.REDIS_PASSWORD || "",
            requestsTimeout: 25000
        };
        this.REDIS_CONFIG_SOCKET = {

            host: process.env.REDIS_HOST || "172.20.30.206",
            port: process.env.REDIS_PORT || 6379,
            password: process.env.REDIS_PASSWORD || "",
            requestsTimeout: 25000
        };
            this.MONGODB_CONNETION_URL = process.env.MONGODB_CONNETION_URL || 'mongodb://172.20.30.206:27017';
            this.SESSION_SECRET = process.env.SESSION_SECRET || "7XSNssWteKyeUgqV4Xb7tf277rT9a666SUPmxWCGNf4rvdJySXrMstFcE9PXCsYQVeGeRC3efV4wtJHa";
        this.TABLE_EVENT_STREAM_NAME = "tableEventStream";
        this.TOURNAMENT_EVENT_STREAM_NAME = "tournamentEventStream";
        this.TOURNAMENT_EVENT_RESPONSE_STREAM_NAME = "tournamentEventResponseStream";
        this.TABLE_MANAGER_STREAM_NAME = "tableManagerStream";
        this.TABLE_EVENT_STREAM_NAME = "tableEventStream";
        this.TOURNAMENT_MANAGER_STREAM_NAME = "tournamentManagerStream";
        this.TOURNAMENT_UPDATE_INTERVAL = 2 * 60 * 1000;
        this.ACCESS_TOKEN_PUBLIC_KEY = process.env.ACCESS_TOKEN_PUBLIC_KEY || "LS0tLS1CRUdJTiBQVUJMSUMgS0VZLS0tLS0KTUZ3d0RRWUpLb1pJaHZjTkFRRUJCUUFEU3dBd1NBSkJBSm9OTlVVSkpFNG5MeHVDQUx5TmE0VXlMQ2Q2ZzA0bgpaY1ZLRlFYWEJpeGcrL0t4QzVZTExTUG1mNnRSemJDQ1FHSlFnVkN2YTFONHBTZ3o2blRKemxrQ0F3RUFBUT09Ci0tLS0tRU5EIFBVQkxJQyBLRVktLS0tLQ";
        this.NUMBER_OF_CPU = 2;
        this.SERVER_ID = "b763ad6e-4af0-4921-9096-8db4b0ef5739";
        this.IS_LOAD_TESTING = false;
        }
    }
}

let environment = new Environment();
export default environment;

/*
this.REDIS_CONFIG1 = {
    host: 'localhost',
    port: '6380',
};*/
