
import Redis from 'ioredis';
import environment from "../../../../config/environment.js";

//const MongoClient = require('mongodb').MongoClient;
import  Mongo from 'mongodb';
import {BASE_GAME_DATA, IN_VALID_TABLE_STATUS_TABLE_ID, VALID_TABLE_ID} from "../tournamentGameMockData.js";
// Connection URL
const url = environment.MONGODB_CONNETION_URL;

const client = new Mongo.MongoClient(url);

class MockDataUtil {
    connectToDB() {
        this.redisClient = new Redis(environment.REDIS_CONFIG);
        return new Promise(((resolve, reject) => {
            client.connect(function (err) {
                if (err) {
                    reject(err);
                } else {
                    console.log('Connected successfully to server');
                    resolve();
                }
                //const db = client.db(dbName);
            });
        }))
    }

    setJSONInRedis(tableId, gameData){
        return new Promise(((resolve, reject) => {
            const key = `tournamentTable:${tableId}`;
            this.redisClient.send_command('JSON.GET', [key, '.', JSON.stringify(gameData)], (error,response)=>{
                if (error){
                    console.log(error);
                    reject(error);
                }else{
                    resolve();
                }
            });
        }))
    }

    deleteJSONInRedis(tableId){
        return new Promise(((resolve, reject) => {
            const key = `tournamentTable:${tableId}`;
            this.redisClient.send_command('DEL', [key], (error,response)=>{
                if (error){
                    console.log(error);
                    reject(error);
                }else{
                    resolve();
                }
            });
        }))
    }

    async prepareMockForJoinTableTest(){
        await this.setJSONInRedis(VALID_TABLE_ID, {
            ...BASE_GAME_DATA, "tableId" : VALID_TABLE_ID
        });
        await this.setJSONInRedis(IN_VALID_TABLE_STATUS_TABLE_ID, {
            ...BASE_GAME_DATA, "tableId" : IN_VALID_TABLE_STATUS_TABLE_ID,
            "state" : "GAMEOVER",
        });
    }

    async clearMockForJoinTableTest(){
        await this.clearMockForJoinTableTest(VALID_TABLE_ID);
        await this.clearMockForJoinTableTest(IN_VALID_TABLE_STATUS_TABLE_ID);
    }

    async prepareMockForMakeMoveTest(){
        let player2Data = BASE_GAME_DATA.players[1];
        player2Data[1].moves = [2]
        await this.setJSONInRedis(VALID_TABLE_ID, {
            ...BASE_GAME_DATA, "tableId" : VALID_TABLE_ID,
            players : player2Data
        });
        /*player2Data[1].moves = [2]
        await this.setJSONInRedis(VALID_TABLE_ID, {
            ...BASE_GAME_DATA, "tableId" : VALID_TABLE_ID,
            players : player2Data
        });
        await this.setJSONInRedis(IN_VALID_TABLE_STATUS_TABLE_ID, {
            ...BASE_GAME_DATA, "tableId" : IN_VALID_TABLE_STATUS_TABLE_ID,
            "state" : "GAMEOVER",
        });*/
    }

    async prepareMockForMakeMoveTestRoundOver(){
        await this.clearMockForJoinTableTest(VALID_TABLE_ID);
        let player2Data = BASE_GAME_DATA.players[1];
        player2Data[1].moves = [2]
        await this.setJSONInRedis(VALID_TABLE_ID, {
            ...BASE_GAME_DATA, "tableId" : VALID_TABLE_ID,
            players : player2Data
        });
    }

    async clearMockForMakeMoveTest(){
        await this.clearMockForJoinTableTest(VALID_TABLE_ID);
    }
}


let mockDataUtil = new MockDataUtil();
export default mockDataUtil;
mockDataUtil.connectToDB()