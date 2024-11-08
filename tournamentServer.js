import environment from './config/environment.js';
import logger from "./util/loggerUtil.js";
import cluster from 'cluster';
import http from 'http';
import https from 'https';
import fs from 'fs';
import { Server } from 'socket.io';
import { createAdapter } from 'socket.io-redis';
import Redis from 'ioredis';
import { setupMaster, setupWorker } from '@socket.io/sticky';
import UserEventHandler from "./handlers/userEventHandler.js";
import CashGameUserEventHandler from './handlers/cashgameUserEventHandler.js';
import os from "os";
// import { instrument } from "@socket.io/admin-ui";
import { serialize, parse } from "cookie";
//import { writeSnapshot } from "heapdump";
import { v4 as uuid } from "uuid";

import {publicIpv4} from 'public-ip';
import userLoginService from './service/userLoginService.js';
import userDataService from './service/userDataService.js';
/*import { StreamChannelBroker } from 'redis-streams-broker';
import GameCommonBroadcastHandler from "./handlers/gameCommonBroadcastHandler";
import GameEventBroadcastHandler from "./handlers/gameEventBroadcastHandler";*/
// import socketDataService from "./service/socketDataService.js";
// import socketRedisJsonPath from "./config/socket-redis-json-path.js";
import redisUtil from "./util/redisUtil.js";
import commonUtil from "./util/commonUtil.js";
import axios from "axios";
global.app = {};

class TournamentServer {
    initClusterServer() {

        if (cluster.isMaster) {
            logger.info(`Server is STARTING ${new Date()}`);
            logger.info(`Master ${process.pid} is running`);
            const options = {
                key: fs.readFileSync('./ssl/poker.key'),
                cert: fs.readFileSync('./ssl/poker.crt')
            }
            const httpServer = https.createServer(options);
            setupMaster(httpServer, {
                loadBalancingMethod: "least-connection", // either "random", "round-robin" or "least-connection"
            });
            console.log(environment.SERVER_PORT)
            httpServer.listen(environment.SERVER_PORT);

            for (let i = 0; i < 2; i++) {
                cluster.fork();
            }

            cluster.on("exit", (worker) => {
                console.log(`Worker ${worker.process.pid} died`);
                cluster.fork();
            });
        } else {
            logger.info(`Worker ${process.pid} started`);

            const options = {
                key: fs.readFileSync('./ssl/poker.key'),
                cert: fs.readFileSync('./ssl/poker.crt')
            }
            const httpServer = https.createServer(options);
            const io = new Server(httpServer, { cors: { origin: "*" } });

            io.adapter(createAdapter(environment.REDIS_CONFIG));
            io.use(async (socket, next) => {

                // OLD AUTH
                ////////////////////////////////////////////////////////////////////
                ////////////////////////////////////////////////////////////////////
                // TODO : AUTH & Multi Device Login Check
                // try {
                //     const { userName, password } = socket.handshake.auth;
                //     /**
                //      * If userName is not provided
                //      * socket connection will established without login
                //      * protected event will not response in this case
                //      */
                //     if (!userName) {
                //         const guestUserId = `guest_${socket.id}`;
                //         socket.join(guestUserId);
                //         socket.userId = guestUserId;
                //         socket.playerId = guestUserId;
                //         return next();
                //     }
                //     socket.join(userName);
                //     /*socket.join(`tournamentListResponseEvent:${userName}`);
                //     socket.join(`tournamentLobbyResponseEvent:${userName}`);*/
                //     socket.join("Tournament:Refresh");
                //     socket.join("Tournament:Break");
                //     logger.debug(`Joined user room: ${userName}`);
                //     socket.userId = userName;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                //     socket.playerId = userName;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                //     next();
                //     // TODO mocked
                //     /*userLoginService.login(userName,password).then((user) => {
                //         socket.join(String(user._id));
                //         logger.debug(`Joined user room: ${String(user._id)}`);
                //         socket.userId = String(user._id);
                //         socket.playerId = user.playerId ;
                //         next();
                //     }).catch((error => {
                //         next(error);    
                //     }));*/
                // } catch (error) {
                //     next(error);
                // }
                ////////////////////////////////////////////////////////////////////
                ////////////////////////////////////////////////////////////////////
                // NEW AUTH
                ////////////////////////////////////////////////////////////////////
                ////////////////////////////////////////////////////////////////////
                try {
                        console.log(environment.IS_LOAD_TESTING);
                    if (environment.IS_LOAD_TESTING) {
                        const { userName, password, deviceType } = socket.handshake.auth;
                    /**
                     * If userName is not provided
                     * socket connection will established without login
                     * protected event will not response in this case
                     */
                        if (!userName) {
                            const guestUserId = `guest_${socket.id}`;
                            socket.join(guestUserId);
                            socket.userId = guestUserId;
                            socket.playerId = guestUserId;
                            return next();
                        }
                        socket.join(userName);
                        /*socket.join(`tournamentListResponseEvent:${userName}`);
                        socket.join(`tournamentLobbyResponseEvent:${userName}`);*/
                        socket.join("Tournament:Refresh");
                        socket.join("Tournament:Break");
                        socket.join("Tournament:DealMaking");
                        socket.join("Tournament:Canceled");
                        logger.debug(`Joined user room: ${userName}`);
                        socket.userId = userName;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                        socket.playerId = userName;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                        socket.playerName = "Mocked:"+userName;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                        socket.deviceType = deviceType || 'browser';
                        socket.networkIp = socket.conn.remoteAddress;


                        next();
                    } else {
                        const { access_token, deviceType } = socket.handshake.auth;
                        if (!access_token) {
                            logger.info('User is not logged in. Create session as guest');
                            const guestUserId = `guest_${socket.id}`;
                            socket.join(guestUserId);
                            socket.userId = guestUserId;
                            logger.debug(`Guest userId: ${guestUserId}`);
                            return next();
                        }
                        const data = userLoginService.verifyJwt(access_token);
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
                            /**
                             * If userName is not provided
                             * socket connection will established without login
                             * protected event will not response in this case
                             */
                            const userData = commonUtil.tryParseJSONObject(userProfile);
                            const userName = userData?.userName;

                            if (!userName) {
                                const guestUserId = `guest_${socket.id}`;
                                socket.join(guestUserId);
                                socket.userId = guestUserId;
                                return next();
                            }
                            const userId = userData?._id;
                            try {
                                socket.join(userData.playerId);
                                /*socket.join(`tournamentListResponseEvent:${userName}`);
                                socket.join(`tournamentLobbyResponseEvent:${userName}`);*/
                                socket.join("Tournament:Refresh");
                                socket.join("Tournament:Update");
                                socket.join("Tournament:Break");
                                socket.join("Tournament:DealMaking");
                                logger.debug(`Joined user room: ${userId}`);
                                socket.playerName = "Mocked:"+userName;
                                socket.userId = userData.playerId;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                                socket.playerId = userData.playerId;//"131dc205-7944-4d14-a624-7251de8b0dbf";                            
                                socket.access_token = access_token;
                                socket.deviceType = deviceType || 'browser';
                                socket.networkIp = socket.conn.remoteAddress;
                                next();
                            } catch (error) {
                                next(error);
                            }
                        }

                    }
                } catch (error) {
                    next(error);
                }

                ////////////////////////////////////////////////////////////////////
                ////////////////////////////////////////////////////////////////////
            });
            const userEventHandler = new UserEventHandler(io);
            const onConnection = (socket) => {
                logger.info('New client connected');
                //TODO: perform any new connection specific actions here.
                userEventHandler.handleEvent(socket);
                socket.on("RefreshToken", (data, callback) => {
                    try {
                        logger.info(`OnSetNewToken: ${JSON.stringify(data)} `)
                        logger.info(`OnSetNewToken: ${data.access_token} `);
                        socket.access_token = data;
                        callback({ success: true, info: "Set new token" });
                    } catch (error) {
                        console.log(error);
                        logger.info(`Error debug string: ${JSON.stringify(error)}`);
                        callback({ success: false, info: error.message });
                    }
                });
            }

            io.on("connection", onConnection);
            setupWorker(io);

        }
    }

    async initSingleServer() {
        console.log("_____________________________________________")
        global.app.serverId = environment.SERVER_ID;
        console.log("Server ID - ", global.app.serverId);
        const redisClient = new Redis(environment.REDIS_CONFIG);
        const pIp = await publicIpv4();//"192.168.0.1";
        console.log(pIp);
        console.log(environment.REDIS_CONFIG)
        redisClient.hset("connectors_count", pIp, 0);
        return new Promise(((resolve, reject) => {
            const httpServer = http.createServer();
            const io = new Server(httpServer, { cors: { origin: "*" },
    pingInterval: 25000,
    pingTimeout: 60000});
            this.io = io;
            io.adapter(createAdapter(environment.REDIS_CONFIG));
            io.use(async (socket, next) => {

                // OLD AUTH
                ////////////////////////////////////////////////////////////////////
                ////////////////////////////////////////////////////////////////////
                // TODO : AUTH & Multi Device Login Check
                // try {
                //     const { userName, password } = socket.handshake.auth;
                //     /**
                //      * If userName is not provided
                //      * socket connection will established without login
                //      * protected event will not response in this case
                //      */
                //     if (!userName) {
                //         const guestUserId = `guest_${socket.id}`;
                //         socket.join(guestUserId);
                //         socket.userId = guestUserId;
                //         socket.playerId = guestUserId;
                //         return next();
                //     }
                //     socket.join(userName);
                //     /*socket.join(`tournamentListResponseEvent:${userName}`);
                //     socket.join(`tournamentLobbyResponseEvent:${userName}`);*/
                //     socket.join("Tournament:Refresh");
                //     socket.join("Tournament:Break");
                //     socket.join("Tournament:DealMaking");
                //     logger.debug(`Joined user room: ${userName}`);
                //     socket.userId = userName;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                //     socket.playerId = userName;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                //     next();
                //     // TODO mocked
                //     /*userLoginService.login(userName,password).then((user) => {
                //         socket.join(String(user._id));
                //         logger.debug(`Joined user room: ${String(user._id)}`);
                //         socket.userId = String(user._id);
                //         socket.playerId = user.playerId ;
                //         next();
                //     }).catch((error => {
                //         next(error);    
                //     }));*/
                // } catch (error) {
                //     next(error);
                // }
                ////////////////////////////////////////////////////////////////////
                ////////////////////////////////////////////////////////////////////
                // NEW AUTH
                ////////////////////////////////////////////////////////////////////
                ////////////////////////////////////////////////////////////////////
                try {
                    console.log('--------- handshake', socket.handshake);

                    if (environment.IS_LOAD_TESTING&&!socket.handshake.auth.access_token) {
                        const { userName, password, deviceType } = socket.handshake.auth;
                    /**
                     * If userName is not provided
                     * socket connection will established without login
                     * protected event will not response in this case
                     */
                        if (!userName) {
                            const guestUserId = `guest_${socket.id}`;
                            socket.join(guestUserId);
                            socket.userId = guestUserId;
                            socket.playerId = guestUserId;
                            return next();
                        }
                         if (userName) {
                                redisClient.set(`${userName}:ServerId`, environment.SERVER_ID);
                                redisClient.hincrby("connectors_count", pIp, 1);
                            }
                        socket.join(userName);
                        /*socket.join(`tournamentListResponseEvent:${userName}`);
                        socket.join(`tournamentLobbyResponseEvent:${userName}`);*/
                        socket.join("Tournament:Refresh");
                        socket.join("Tournament:Break");
                        logger.debug(`Joined user room: ${userName}`);
                        socket.userId = userName;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                        socket.playerId = userName;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                        socket.playerName = "Mocked:"+userName;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                        socket.deviceType = deviceType || 'browser';
                        socket.networkIp = socket.conn.remoteAddress;

                        next();
                    } else {
                        console.log('--------- handshake', socket.handshake);
                        let isSingleCashgame = false;
                        let channelId;
                        let { access_token, deviceType } = socket.handshake.auth;
                        if (!access_token) {
                            // throw Error('User is not logged in. Create session as guest');
                            console.error("User is not logged in. Create session as guest")
                            logger.info('User is not logged in. Create session as guest');
                            const guestUserId = `guest_${socket.id}`;
                            socket.join(guestUserId);
                            socket.userId = guestUserId;
                            logger.debug(`Guest userId: ${guestUserId}`);
                            return next();
                        }
                        let data;
                        if (access_token.indexOf(":channelId:")>0) {
                            isSingleCashgame = true;
                            channelId = access_token.split(":channelId:")[0]
                            access_token = access_token.split(":channelId:")[1];
                        } 
                        data = userLoginService.verifyJwt(access_token);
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
                            /**
                             * If userName is not provided
                             * socket connection will established without login
                             * protected event will not response in this case
                             */
                            const userData = commonUtil.tryParseJSONObject(userProfile);
                            const userName = userData?.userName;
                             if (userData&&userData.playerId) {
                                redisClient.set(`${userData.playerId}:ServerId`, environment.SERVER_ID);
                                redisClient.hincrby("connectors_count", pIp, 1);
                            }
                            if (!userName) {
                                const guestUserId = `guest_${socket.id}`;
                                socket.join(guestUserId);
                                socket.userId = guestUserId;
                                return next();
                            }
                            const userId = userData?._id;
                            let sockets = await this.io.in(userData.playerId).fetchSockets();
                            for (let socket of sockets) {
                                if (isSingleCashgame) {
                                    if(socket.isSingleCashgame&&socket.channelId == channelId) {
                                        socket.emit("forcedisconnect", {info: "you logged in from another device"});
                                        socket.disconnect();
                                    }
                                } else {
                                    if(!socket.isSingleCashgame) {
                                        socket.emit("forcedisconnect", {info: "you logged in from another device"});
                                        socket.disconnect();
                                    }
                                }
                                
                            }
                            try {
                                socket.join(userData.playerId);
                                /*socket.join(`tournamentListResponseEvent:${userName}`);
                                socket.join(`tournamentLobbyResponseEvent:${userName}`);*/
                                socket.join("Tournament:Refresh");
                                socket.join("Tournament:Removed");
                                socket.join("Tournament:Update");
                                socket.join("Tournament:Break");
                                socket.join("Tournament:DealMaking");
                                socket.join("Tournament:AddOn");
                                socket.join("Tournament:Canceled");
                                logger.debug(`Joined user room: ${userId}`);
                                socket.playerName = "Mocked:"+userName;
                                socket.userId = userData.playerId;//"131dc205-7944-4d14-a624-7251de8b0dbf";
                                socket.playerId = userData.playerId;//"131dc205-7944-4d14-a624-7251de8b0dbf";                            
                                socket.access_token = access_token;
                                socket.deviceType = deviceType || 'browser';
                                socket.networkIp = socket.conn.remoteAddress;
                                if (socket.networkIp && socket.networkIp.length == 0 || !socket.networkIp) {
                                    socket.networkIp = socket.handshake?.headers["x-forwarded-for"]?.split(",")[0]
                                }
                                socket.isSingleCashgame = isSingleCashgame;
                                socket.channelId = channelId;

                                
                                const ipv4Part = socket.networkIp.split(":").pop();
                                const finalIP = ipv4Part.replace(/^0+/, "");

                                const privateIpRegex = /^(127\.|10\.|192\.168\.)/;

                                if (privateIpRegex.test(finalIP)) {
                                    console.log(`Skipping IP lookup for private/private IP:${finalIP}`);
                                    next();
                                    return;
                                }
                                
                                const response = await axios.get(`http://ip-api.com/json/${finalIP}`);
                                // console.log(response.data);
                                if (response && response.data) {
                                    userDataService.updateIpData(userData.playerId, response.data)
                                }
                                next();
                            } catch (error) {
                                next(error);
                            }
                        }

                    }
                } catch (error) {
                    next(error);
                }

                ////////////////////////////////////////////////////////////////////
                ////////////////////////////////////////////////////////////////////
            });
            const userEventHandler = new UserEventHandler(io);
            console.log('---____---- server port ', environment.SERVER_PORT);
            const onConnection = (socket) => {
                // const { userName  } = socket.handshake.auth;
                
                logger.info('New client connected');
                // socketDataService.setSocketData(socketRedisJsonPath.getSocketPath(socket.id), {});
                //TODO: perform any new connection specific actions here.
                userEventHandler.handleEvent(socket);
                let cashgameUserEventHandler = new CashGameUserEventHandler(socket);
                cashgameUserEventHandler.handleEvent(socket);

               socket.on("RefreshToken", async (data, callback) => {
                    try {
                        logger.info(`OnSetNewToken: ${JSON.stringify(data)} `)
                        logger.info(`OnSetNewToken: ${data.access_token} `);
                        socket.access_token = data;
                        
                        const userProfile = await redisUtil.getData(data);
                        const userData = commonUtil.tryParseJSONObject(userProfile);
                        let sockets = await this.io.in(userData.playerId).fetchSockets();
                        const payload = {
                            eventName: "refreshAccessToken",
                            data: {
                                access_token: data
                            }
                        }
                        for (let tempSocket of sockets) {
                            if (tempSocket && tempSocket.playerId == "" + userData.playerId&&tempSocket.isSingleCashgame) {
                                tempSocket.emit("refreshAccessToken", payload)
                            }
                        }
                        if (typeof callback == 'function') callback({ success: true, info: "Set new token" });
                    } catch (error) {
                        console.log(error);
                        logger.info(`Error debug string: ${JSON.stringify(error)}`);
                        if (typeof callback == 'function')  callback({ success: false, info: error.message });
                    }
                });
                socket.on('disconnect',()=>{
                    console.log('DISCONNECT ########');
                    cashgameUserEventHandler.disconnect();
                    cashgameUserEventHandler = null;
                });
            }

            io.on("connection", onConnection);

            httpServer.listen(environment.SERVER_PORT);
            resolve(io);
        }))

    }

}
export default TournamentServer;

