import Redis from 'ioredis';
import logger from '../util/loggerUtil.js';
import environment from '../config/environment.js';
import RedisJson from "../data-layer/RedisJson.js";
import redisJsonPath from "../config/redis-json-path.js";

class TournamentDataService{

    constructor() {
        this.redisJson = new RedisJson(redisJsonPath.parentKey);
        this.redisJson.initRedis().then(() => {
            this.redisJson.initializeParentKey().catch((err) => {
                logger.debug("TournamentDataService :: Redis Client Parent Key Initialization Error", err);
            });
        }).catch((err) => {
            logger.debug("TournamentDataService :: Redis Client Initialization Error", err);
        });


        this.init().then(() => {
            logger.info(`TournamentDataService Initialized!`);
        }).catch((e)=>{
            logger.error(`TournamentDataService fail to Initialize`,e );
        });
    }

    async init(){
        this.redisClient = await new Redis(environment.REDIS_CONFIG);
    }

    async getAllTournaments(){
        const tournaments = [];
        const keys = await this.getKeys();
        for (const key of keys ){
            tournaments.push(await this.getTournamentData(key));
        }
        return tournaments;
    }

    async getTournamentDetails(tournamentId){
       /* const key = `tournaments:_${tournamentId}`;
        return this.getTournamentData(key);*/
        
        return await this.redisJson.getData(redisJsonPath.getTournamentPath(tournamentId));
    }

    getKeys(){
        return new Promise((resolve,reject)=>{
            const keys = [];
            
            const stream = this.redisClient.scanStream({
                match: 'tournaments:*'
            });
            
            stream.on("data", (pageKeys) => {
                keys.push(...pageKeys);
            });

            stream.on("end", () => {
                logger.debug(keys);
                resolve(keys);
            });
            
        });
    }

    getTournamentData(key){
        return new Promise((resolve,reject)=>{
            this.redisClient.send_command('JSON.GET', [key, '.']).then(res => {
                logger.debug(res);
                resolve(JSON.parse(res));
            }).catch(error => {
                logger.error(error);
                reject(error);
            });
        });
    }

}

const tournamentDataService = new TournamentDataService()
export default tournamentDataService;
