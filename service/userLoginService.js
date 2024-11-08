import cryptoUtil from "../util/cryptoUtil.js";
import redisUtil from "../util/redisUtil.js";
import userDataService from "./userDataService.js";
import environment from '../config/environment.js';
import jwt from 'jsonwebtoken';

class UserLoginService {
    constructor() {
        this.accessTokenPublicKey = environment.ACCESS_TOKEN_PUBLIC_KEY;
    }

    async login(userName, password) {
        return new Promise((resolve, reject) => {
            userDataService.getUserDetailsByName(userName).then(user => {
                if (!user) {
                    reject("Invalid user");
                }
                if (cryptoUtil.encrypt(password).result !== user.password) {
                    reject("Invalid password");
                }
                resolve(user);
            }).catch(error => {
                reject(error);
            });
        });
    }

    verifyJwt(token) {
        let publicKey;
        try {
            const base64PublicKey = this.accessTokenPublicKey;
            publicKey = Buffer.from(base64PublicKey, 'base64').toString('utf-8');
            console.log("Decoded public key ===>", publicKey);
        } catch (err) {
            console.error("Error while decoding public key ===>", err.name, err.message);
            throw err;  // Optional: Stop execution if key decoding fails
        }
        try {
            const res = jwt.verify(token, publicKey, { algorithms: ['RS256'] });
            console.log("res of verify token ==========>", res);
            return res;
        } catch (err) {
            console.error("JWT verification failed ===>", err.name, err.message);
            throw err;
        }
    }


    async checkTokenIsExpired(socket) {
        try {
            const access_token = socket.access_token;
            const data = this.verifyJwt(access_token);
            if (!data) {
                throw Error('Session Expired');
            }

            const userProfile = await redisUtil.getData(access_token);
            if (userProfile?.error) {
                throw Error('Something went wrong with redis');
            }
            else if (!userProfile) {
                //access_token does not exists in redis
                throw Error('Invalid Session');
            }
            else {
                return { isValid: true, message: "Token is valid!" };
            }
        } catch (error) {
            return { isValid: false, message: error.message };
        }

    }

}

const userLoginService = new UserLoginService();
export default userLoginService;
