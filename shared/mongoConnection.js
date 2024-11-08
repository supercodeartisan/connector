import mongodb from 'mongodb';
import environment from '../config/environment.js';

const url = environment.MONGODB_CONNETION_URL; // `mongodb://${environment.MONGO_CONFIG.host}:${environment.MONGO_CONFIG.port}`;

class MongoConnection{
    
    client;

    constructor(){
        this.client = new mongodb.MongoClient(url,{ useUnifiedTopology: true });
    }

    db(dbName){
        return new Promise((resolve,reject)=>{
            if (!this.client.isConnected()) {
                this.client.connect().then(()=>{
                    console.log("Mongodb database connected to server on url: " + url);
                    resolve(this.client.db(dbName));
                }).catch((error=>{
                    reject(error);
                }));
            }else{
                resolve(this.client.db(dbName));
            }
        });
    }    
}

const mongoConnection = new MongoConnection();
export default mongoConnection;
