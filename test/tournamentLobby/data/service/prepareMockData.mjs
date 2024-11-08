import {
    IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD, IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID,
    LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD,
    LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID,
    LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD,
    LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID,
    NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD,
    NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID,
    NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD,
    NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID, RE_ENTRY_OPEN_TOURNAMENT_RECORD, RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID,
    REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD,
    REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID,
    REGISTRATION_OPEN_TOURNAMENT_RECORD,
    REGISTRATION_OPEN_TOURNAMENT_RECORD_ID,
    TOURNAMENT_BASE_ID,
    TOURNAMENT_COMMON_DATA,
    USER_PROFILE,
    USER_PROFILE_ID
} from "../tournamentLobbyMockData.mjs";
import Redis from 'ioredis';
import environment from "../../../../config/environment.js";

//const MongoClient = require('mongodb').MongoClient;
import  Mongo from 'mongodb';
import RedisJson from "../../../../data-layer/RedisJson.js";
// Connection URL
const url = environment.MONGODB_CONNETION_URL;

const client = new Mongo.MongoClient(url);

class MockDataUtil {
    async connectToDB() {
        this.redisClient = new RedisJson(environment.REDIS_CONFIG, 'tournaments');
        await this.redisClient.initRedis();
        await this.redisClient.initializeParentKey();
        await client.connect();
    }

    insert(dbName, collectionName, data) {
        return new Promise(((resolve, reject) => {
            const db = client.db(dbName);
            db.collection(collectionName).insertOne(data, {}, (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            })
        }))
    }

    delete(dbName, collectionName, id) {
        return new Promise(((resolve, reject) => {
            const db = client.db(dbName);
            db.collection(collectionName).deleteOne({_id:id}, {}, (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            })
        }))
    }

    deleteByFiler(dbName, collectionName, filter) {
        return new Promise(((resolve, reject) => {
            const db = client.db(dbName);
            db.collection(collectionName).deleteMany(filter, {}, (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            })
        }))
    }

    update(dbName, collectionName, filter, updateObj) {
        return new Promise(((resolve, reject) => {
            const db = client.db(dbName);
            db.collection(collectionName).updateOne(filter, {$set: updateObj},{}, (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            })
        }))
    }

    updatePlayerBalance(balance){
        return this.update('pokerdb', 'users',{_id:USER_PROFILE_ID}, {realChips: balance})
    }

    insertMockUser(){
        return this.insert('pokerdb', 'users',USER_PROFILE)
    }
    deleteMockUser(){
        return this.delete('pokerdb', 'users',USER_PROFILE_ID)
    }

    async insertTournamentRecord(){
        await this.redisClient.setData(`._${TOURNAMENT_BASE_ID}`, TOURNAMENT_COMMON_DATA);
    }

    async deleteTournamentRecord(){
        await this.redisClient.setData(`.`, {});
        // await this.delete('pokerTournamentDb', 'tournament', TOURNAMENT_BASE_ID)
        // let message = {eventName: 'TournamentClearData', data: {tournamentId : TOURNAMENT_BASE_ID} }
        // return this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message))
    }
    async insertTournamentRecordForRegistrationTest(){
        await this.insert('pokerdb', 'users',USER_PROFILE);
        await this.redisClient.setData(`._${REGISTRATION_OPEN_TOURNAMENT_RECORD_ID}`, REGISTRATION_OPEN_TOURNAMENT_RECORD);
        await this.redisClient.setData(`._${REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID}`, REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD);
        await this.redisClient.setData(`._${NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID}`, NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD);
        // await this.insert('pokerTournamentDb', 'tournament', REGISTRATION_OPEN_TOURNAMENT_RECORD)
        // await this.insert('pokerTournamentDb', 'tournament', REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD)
        // await this.insert('pokerTournamentDb', 'tournament', NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD)
        // let message1 = {eventName: 'TournamentDataRefresh', data: {tournamentId : REGISTRATION_OPEN_TOURNAMENT_RECORD_ID} }
        // let message2 = {eventName: 'TournamentDataRefresh', data: {tournamentId : REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID} }
        // let message3 = {eventName: 'TournamentDataRefresh', data: {tournamentId : NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID} }
        // this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message1))
        // this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message2))
        // return this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message3))
    }

    async deleteTournamentRecordForRegistrationTest(){
        await this.delete('pokerdb', 'users',USER_PROFILE_ID);
        await this.redisClient.setData(`.`, {});
        // await this.deleteByFiler('pokerTournamentDb', 'tournamentRegistrations',{playerId:USER_PROFILE_ID})
        // await this.delete('pokerTournamentDb', 'tournament', REGISTRATION_OPEN_TOURNAMENT_RECORD_ID)
        // await this.delete('pokerTournamentDb', 'tournament', REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID)
        // await this.delete('pokerTournamentDb', 'tournament', NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID)
        // let message1 = {eventName: 'TournamentClearData', data: {tournamentId : REGISTRATION_OPEN_TOURNAMENT_RECORD_ID} }
        // let message2 = {eventName: 'TournamentClearData', data: {tournamentId : REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID} }
        // let message3 = {eventName: 'TournamentClearData', data: {tournamentId : NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID} }
        // this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message1))
        // this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message2))
        // return this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message3))
    }
    async insertTournamentRecordForLateRegistrationTest(){
        await this.insert('pokerdb', 'users',USER_PROFILE);
        await this.redisClient.setData(`._${LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID}`, LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD);
        await this.redisClient.setData(`._${LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID}`, LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD);
        await this.redisClient.setData(`._${NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID}`, NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD);
        // await this.insert('pokerTournamentDb', 'tournament', LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD)
        // await this.insert('pokerTournamentDb', 'tournament', LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD)
        // await this.insert('pokerTournamentDb', 'tournament', NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD)
        // let message1 = {eventName: 'TournamentDataRefresh', data: {tournamentId : LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID} }
        // let message2 = {eventName: 'TournamentDataRefresh', data: {tournamentId : LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID} }
        // let message3 = {eventName: 'TournamentDataRefresh', data: {tournamentId : NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID} }
        // this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message1))
        // this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message2))
        // return this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message3))
    }

    async deleteTournamentRecordForLateRegistrationTest(){
        await this.delete('pokerdb', 'users',USER_PROFILE_ID);
        await this.redisClient.setData(`.`, {});
        // await this.deleteByFiler('pokerTournamentDb', 'tournamentRegistrations',{playerId:USER_PROFILE_ID})
        // await this.delete('pokerTournamentDb', 'tournament', LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID)
        // await this.delete('pokerTournamentDb', 'tournament', LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID)
        // await this.delete('pokerTournamentDb', 'tournament', NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID)
        // let message1 = {eventName: 'TournamentClearData', data: {tournamentId : LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID} }
        // let message2 = {eventName: 'TournamentClearData', data: {tournamentId : LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID} }
        // let message3 = {eventName: 'TournamentClearData', data: {tournamentId : NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID} }
        // this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message1))
        // this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message2))
        // return this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message3))
    }

    async insertTournamentRecordForReEntryTest(){
        await this.insert('pokerdb', 'users',USER_PROFILE);
        await this.redisClient.setData(`._${RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID}`, RE_ENTRY_OPEN_TOURNAMENT_RECORD);
        await this.redisClient.setData(`._${IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID}`, IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD);
        // await this.insert('pokerTournamentDb', 'tournament', RE_ENTRY_OPEN_TOURNAMENT_RECORD)
        // await this.insert('pokerTournamentDb', 'tournament', IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD)
        // let message1 = {eventName: 'TournamentDataRefresh', data: {tournamentId : RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID} }
        // let message2 = {eventName: 'TournamentDataRefresh', data: {tournamentId : IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID} }
        // this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message1))
        // return this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message2))
    }

    async deleteTournamentRecordForReEntryTest(){
        await this.delete('pokerdb', 'users',USER_PROFILE_ID);
        await this.redisClient.setData(`.`, {});
        // await this.deleteByFiler('pokerTournamentDb', 'tournamentRegistrations',{playerId:USER_PROFILE_ID})
        // await this.delete('pokerTournamentDb', 'tournament', RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID)
        // await this.delete('pokerTournamentDb', 'tournament', IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID)
        // let message1 = {eventName: 'TournamentClearData', data: {tournamentId : RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID} }
        // let message2 = {eventName: 'TournamentClearData', data: {tournamentId : IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID} }
        // this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message1))
        // return this.redisClient.xadd(environment.TOURNAMENT_MANAGER_STREAM_NAME,'*','data', JSON.stringify(message2))
    }

}


let mockDataUtil = new MockDataUtil();
export default mockDataUtil;