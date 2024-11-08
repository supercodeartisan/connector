import mongoConnection from "../shared/mongoConnection.js";
import logger from "../util/loggerUtil.js";

class UserDataService{

    async getUserDetailsByName(userName){
        return this.getUser({ userName });
    }

    async getUserDetailsById(_id){
        return this.getUser({ _id });
    }

    async getUser(query){
        return new Promise((resolve,reject)=>{
            mongoConnection.db('pokerdb').then(dbo => {
                dbo.collection('users').findOne(query).then((user) => {
                    logger.debug(user);
                    resolve(user);
                }).catch(error => {
                    logger.error(error);
                    reject(error);
                });
            }).catch(error => {
                logger.error(error);
                reject(error);
            });
        });
    }

    async getTableByInviteCode(inviteCode) {
        return new Promise((resolve,reject)=>{
            mongoConnection.db('pokerdb').then(dbo => {
                dbo.collection('tables').findOne({inviteCode: inviteCode, isActive: true, status: "active"}).then((table) => {
                    logger.debug(table);
                    resolve(table);
                }).catch(error => {
                    logger.error(error);
                    reject(error);
                });
            }).catch(error => {
                logger.error(error);
                reject(error);
            });
        });
    }
    async updateIpData(playerId, data) {
        return new Promise((resolve,reject)=>{
            mongoConnection.db('pokerdb').then(dbo => {
                dbo.collection('users').updateOne({playerId}, {$set: {ipData: data}}).then((user) => {
                    logger.debug(user);
                    resolve(user);
                }).catch(error => {
                    logger.error(error);
                    reject(error);
                });
            }).catch(error => {
                logger.error(error);
                reject(error);
            });
        });
    }
    
}

const userDataService = new UserDataService();
export default userDataService;