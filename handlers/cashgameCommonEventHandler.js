import logger from "../util/loggerUtil.js";
import environment from "../config/environment.js";
import chalk from "chalk";
import RedisStreamListener from "../data-layer/RedisStreamListener.js";
import { cashgameCommonStreams } from "../config/streams.js";
import RedisStreamPublisher from "../data-layer/RedisStreamPublisher.js";
import userDataService from "../service/userDataService.js";
import { v4 as uuidv4 } from 'uuid';

const { red } = chalk;
import autoBind from "auto-bind";

class CashGameCommonEventHandler {

    constructor(socket) {
        this.socket = socket;
        this.playerId = socket.playerId;
        this.channelId = socket.channelId;
        this.isSingleCashgame = socket.isSingleCashgame;
        this.tempPlayerId = uuidv4()
        this.initListener();
        this.channelsListenners = {}
        // initialize stream speaker
        this.streamPublisher = new RedisStreamPublisher(
            environment.REDIS_CONFIG,
            cashgameCommonStreams.outStream
        );
        this.streamPublisher.initRedis().catch(err => {
            console.log("TournamentLobbyEventHandler : Constructor : ", err);
        });
        // automatic bind "this" to the methods
        autoBind(this);
    }

    getPlayerId() {
        
        if (this.isSingleCashgame) {
            return `${this.playerId}:${this.channelId}`
        }
        return this.playerId ? this.playerId : this.tempPlayerId;
    }

    async disconnect() {
        const payload = {
            eventName: "connector.entryHandler.handleClosedSession",
            msg: {data: {
                playerId: this.playerId
            }}
        }
        await this.streamPublisher.addToStream(payload);
        if (this.streamListener) {
            this.streamListener.disconnect();
            this.streamListener = null;
        }
        if (this.channelsListenners && Object.keys(this.channelsListenners).length > 0) {
            for (let key in this.channelsListenners) {
                this.channelsListenners[key].disconnect();
                this.channelsListenners[key] = null;
            }
        }
    }

    async initListener(cb) {
        if (this.streamListener) {
            this.streamListener.disconnect();
        }
        // initialize stream listener
        this.streamListener = new RedisStreamListener(
            environment.REDIS_CONFIG,
            cashgameCommonStreams.inResponseStream + ":" + this.getPlayerId(),
            cashgameCommonStreams.consumerGroupName,
            cashgameCommonStreams.consumerName
        );

        /*`${tournamentLobby.consumerGroupName}-${new Date().getTime()}`,
            `${tournamentLobby.consumerName}-${new Date().getTime()}`*/
        this.streamListener.initRedis().then(() => {
            return this.streamListener.createConsumerGroup();
        }).then(() => {
            if (cb) {
                setTimeout(() => {
                    cb();
                }, (10));
            }
            return this.streamListener.consume(this.commonEventHandler);

        }).catch(err => {
            console.error(err);
        });

    }

    async commonEventHandler(data) {
        console.log('---- receive data from common streawm ----', data);
        if (data.eventOrigin && data.eventOrigin === 'gate.gateHandler.getConnector') {
            if (data.data.success && data.data.user && data.data.user.playerId) {
                this.playerId = data.data.user.playerId;
                console.log('----- init new stream for logged in player ---- ', this.playerId);
                this.initListener(() => {
                    this.socket.emit("commonEventResponse", data);
                });
            }
        } 
        else if (data.eventOrigin && data.eventOrigin === 'KickAllPlayerSession') {
            // disconnect player from socket
            const delay = 3000;           
            if (this.socket) {
                this.socket.emit("ConnectionClosed", {
                    route: 'ConnectionClosed',
                    data: {
                        info: `The connection will be closed`,
                        delay
                    }
                });  
            }
            setTimeout(() => {
                this.socket.disconnect();
                console.log('SOCKET WAS CLOSED FOR MAINTENANCE');
            }, delay);
        }        
        else {
            this.socket.emit("commonEventResponse", data);
             if ( data.eventOrigin === 'banPLayer') {
                if (this.streamListener) {
                    this.streamListener.disconnect();
                    this.streamListener = null;
                }
                if (this.channelsListenners && Object.keys(this.channelsListenners).length > 0) {
                    for (let key in this.channelsListenners) {
                        this.channelsListenners[key].disconnect();
                        this.channelsListenners[key] = null;
                    }
                }
                this.socket.leave(this.playerId)
            }
        }
        if (this.socket.connected) {
            console.log('ACK -------------- CONNECTED ----', this.playerId);
            if (data.eventName === 'isConnectedOnLogin') {
                const payload = {
                    eventName: '',
                    msg: data,
                    callbackStream: cashgameCommonStreams.inResponseStream + ":" + this.getPlayerId()
                };
            }
        } else {
            console.log('ACK -------------- DISCONNECTED ----', this.playerId);

        }
    }

    async handleMessage(socket, message, callback) {
        let deviceType = socket.deviceType;
        let networkIp = socket.networkIp;
        message.deviceType = message.deviceType || deviceType;
        message.networkIp = networkIp;
        console.error("________________________________________________")
        console.error(socket.networkIp);
        console.error("________________________________________________")
        if (socket.playerId) message.requestedPlayerId = socket.playerId;
        
        try {
            const payload = this.createMessage(message.eventName, message);
            if (message.eventName == 'connector.entryHandler.disconnectfrombe') {
                callback({ success: true });
                if (this.streamListener) {
                    this.streamListener.disconnect();
                    this.streamListener = null;
                }
                if (this.channelsListenners && Object.keys(this.channelsListenners).length > 0) {
                    for (let key in this.channelsListenners) {
                        this.channelsListenners[key].disconnect();
                        this.channelsListenners[key] = null;
                    }
                }
                this.socket.leave(this.playerId);
                socket.disconnect();
            }
            if (message.eventName == 'connector.entryHandler.logout') {
                    this.socket.emit("commonEventResponse", {
                        err: null,
                        data: {
                            success: true
                        },
                        eventOrigin: "connector.entryHandler.logout",
                        requestedPlayerId: message.requestedPlayerId
                    })
                    callback({ success: true });
                    this.socket.leave(this.playerId);
                    this.disconnect();
                    socket.disconnect();
                    return;
            }
            if (message.data && message.data.channelId && !this.isSingleCashgame && message.data.playerId && message.eventName !== "connector.entryHandler.getTable") {
                if(!this.channelsListenners[message.data.channelId]) {
                    this.channelsListenners[message.data.channelId] = new RedisStreamListener(
                        environment.REDIS_CONFIG,
                        cashgameCommonStreams.inResponseStream + ":" + message.data.playerId + ":" + message.data.channelId,
                        cashgameCommonStreams.consumerGroupName,
                        cashgameCommonStreams.consumerName
                    );
                    this.channelsListenners[message.data.channelId].initRedis().then(() => {
                        return this.channelsListenners[message.data.channelId].createConsumerGroup();
                    }).then(() => {
                        
                        this.channelsListenners[message.data.channelId].consume(this.commonEventHandler);
                        return this.streamPublisher.addToStream(payload);
                    }).catch(err => {
                        console.log("HEEEEEEEEEEEEE")
                        console.error(err);
                    });
                } else {
                    await this.streamPublisher.addToStream(payload);
                }
            } else {
                if (message.eventName === "room.channelHandler.joinChannelByInvitecode") {
                    if (message.data&&message.data.inviteCode) {
                        const table = await userDataService.getTableByInviteCode(message.data.inviteCode);
                        if (table&&table._id) {
                            let channelId = table._id.toString();
                            if(!this.channelsListenners[channelId]) {
                                this.channelsListenners[channelId] = new RedisStreamListener(
                                    environment.REDIS_CONFIG,
                                    cashgameCommonStreams.inResponseStream + ":" + message.requestedPlayerId + ":" + channelId,
                                    cashgameCommonStreams.consumerGroupName,
                                    cashgameCommonStreams.consumerName
                                );
                                this.channelsListenners[channelId].initRedis().then(() => {
                                    return this.channelsListenners[channelId].createConsumerGroup();
                                }).then(() => {
                                    
                                    return this.channelsListenners[channelId].consume(this.commonEventHandler);
                        
                                }).catch(err => {
                                    console.log("HEEEEEEEEEEEEE")
                                    console.error(err);
                                });
                            }
                        } else {
                            const data = {
                                err: null,
                                data: {
                                    success: false,
                                    info: "Invalid PIN. Please try again."
                                },
                                eventOrigin: message.eventName,
                                requestedPlayerId: message.requestedPlayerId
                            }
                            this.socket.emit("commonEventResponse", data);
                        }

                    }
                }
                    await this.streamPublisher.addToStream(payload);    
            }
            
            if (callback && typeof callback === 'function') {
                callback({ success: true });
            }

        } catch (err) {
            console.log(err);
            if (callback && typeof callback === 'function') {
                callback({ success: false, info: err });
            }

        }
    }

    createMessage(eventName, data) {
        data.isSingleCashgame = this.isSingleCashgame;
        if (eventName == "room.channelHandler.getHandHistory") {
            data.playerId = this.playerId;
        } 
        return {
            eventName,
            msg: data,
            callbackStream: cashgameCommonStreams.inResponseStream + ":" + this.getPlayerId()
        };
    }



    validateData(data) {
        return new Promise((resolve, reject) => {
            if (!data.playerId) {
                reject("User not logged in");
            }
            if (!data.tournamentId) {
                reject("Tournament not received");
            }
            resolve();
        });
    };

    async blockGuest(playerId) {
        if (typeof playerId === "string" && playerId.startsWith("guest")) {
            throw new Error("Guest user are not allowed for this event");
        }
    }

    handleEvent(socket) {
        socket.on("common", async (message, callback) => {
            // console.log(red('Request on Socket - ', JSON.stringify(message)));
            logger.debug(`Message received on socket: ${JSON.stringify(message)}`);
            //check token 
            this.handleMessage(socket, message, callback);


        });
    };

}

export default CashGameCommonEventHandler;
