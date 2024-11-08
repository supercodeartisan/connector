import environment from "../config/environment.js";
import { SUCCESS_RESPONSE } from "./mockData.js";
import logger from "../util/loggerUtil.js";
import RedisStreamPublisher from "../data-layer/RedisStreamPublisher.js";
import { buddyList, tournamentLobby } from "../config/streams.js";
import { tournamentTableManager } from "../config/streams.js";
import userLoginService from '../service/userLoginService.js';


class TournamentGameEventHandler {

    constructor(io) {
        this.io = io;
        this.streamPublisher = new RedisStreamPublisher(
            environment.REDIS_CONFIG,
            tournamentLobby.outStream
        );
        this.streamPublisher.initRedis().catch(err => {
            console.log("TournamentGameEventHandler : Constructor : ", err);
        });
        //
        this.streamPublisher2 = new RedisStreamPublisher(
            environment.REDIS_CONFIG,
            buddyList.outStream
        );
        this.streamPublisher2.initRedis().catch(err => {
            console.log("TournamentGameEventHandler : Constructor : ", err);
        });
    }

    async handleMessage(socket, message, callback) {

        console.log("GAME", message);
        let dynamicStream = null;
        //TODO validate input request. Base fields only.

        // ChannelId is mapped to TableId
        if (message.data.channelId) {
            message.data.tableId = message.data.channelId;
        }
        //Player Id is mapped from socket not from the request.
        message.data.playerId = socket.playerId;
        message.data.playerName = socket.playerName;
        message.data.deviceType = socket.deviceType;
        message.data.networkIp = socket.networkIp;

        //isRequested & channelType is set in the server itself
        message.data.isRequested = true;
        message.data.channelType = "TOURNAMENT";

        if (message.data.tableId) {
            dynamicStream = `${tournamentTableManager.connectorToTableManager}:${message.data.tableId}`;
        }

        let ed = {
            eventName: message.eventName,
            eventData: message.data
        };

        //this.redisClient.xadd(environment.TABLE_EVENT_STREAM_NAME,'*','data', JSON.stringify(message))
        switch (message.eventName) {
            case "enterTable":
                await this.streamPublisher.addToDynamicStream(tournamentTableManager.inStream, ed);
                if (callback && typeof callback === "function") {
                    let response = {
                        success: true,
                        action: message.eventName,
                        channelId: message.data.channelId,
                    };
                    callback(response);
                }
                break;
            case "joinTable":
                await this.streamPublisher.addToDynamicStream(dynamicStream, ed);
                if (callback && typeof callback === "function") {
                    let response = {
                        success: true,
                        action: message.eventName,
                        channelId: message.data.channelId,
                    };
                    callback(response);
                }
                break;
            case "resume":
                await this.streamPublisher.addToDynamicStream(dynamicStream, ed);
                if (callback && typeof callback === "function") {
                    let response = {
                        success: true,
                        action: message.eventName,
                        channelId: message.data.channelId,
                    };
                    callback(response);
                }
                break;
            case "makeMove":
            case "sitOut":
            case "reBuy":
            case "addOn":
            case "resetSitout":
            case "updateTableSettings":
            case "preCheck":
            case "chat":
            case "channelBroadcast":
                if (socket.tableIds && socket.tableIds.indexOf(message.data.tableId) < 0) {
                    if (callback && typeof callback === "function") {
                        callback({ success: false, info: "You are not allowed perform this operation in this table" });
                    }
                } else {
                    await this.streamPublisher.addToDynamicStream(dynamicStream, ed);
                    if (callback && typeof callback === "function") {
                        let response = {
                            success: true,
                            action: message.eventName,
                            channelId: message.data.channelId,
                        };
                        callback(response);
                    }
                }

                break;
            case "message":
                if (socket.tableIds && socket.tableIds.indexOf(message.data.tableId) < 0) {
                    if (callback && typeof callback === "function") {
                        callback({
                            success: false,
                            info: "You are not allowed perform this operation in this table",
                        });
                    }
                } else {
                    await this.streamPublisher.addToDynamicStream(dynamicStream, ed);
                    if (callback && typeof callback === "function") {
                        let response = {
                            success: true,
                            action: message.eventName,
                            channelId: message.data.channelId,
                            tableId: message.data.tableId,
                            message: message.data.messageText,
                        };
                        callback(response);
                    }
                }
                break;
            case "emoji":
                if (socket.tableIds && socket.tableIds.indexOf(message.data.tableId) < 0) {
                    if (callback && typeof callback === "function") {
                        callback({
                            success: false,
                            info: "You are not allowed perform this operation in this table",
                        });
                    }
                } else {
                    await this.streamPublisher.addToDynamicStream(dynamicStream, ed);
                    if (callback && typeof callback === "function") {
                        let response = {
                            success: true,
                            action: message.eventName,
                            tournamentId: message.data.tournamentId,
                            tableId: message.data.tableId,
                            emoji: message.data.emoji,
                            playerId: message.data.playerId,
                            toPlayerId: message.data.toPlayerId,
                        };
                        callback(response);
                    }
                }
                break;
            case "changePlayerMute":
            case "getPlayerMute":
                try {
                    await this.streamPublisher.addToStream({ ...message, data: { ...message.data, playerId: socket?.userId, eventName: message.eventName } });
                    callback({ success: true });
                } catch (error) {
                    console.log(error);
                    callback({ success: false, info: error });
                }
                break;
            /*case "PreAction":
                if (callback && typeof callback === "function") {
                    // TODO service to get data
                    callback(SUCCESS_RESPONSE);
                }
                break;
            case "SitOut":
                if (callback && typeof callback === "function") {
                    // TODO service to get data
                    callback(SUCCESS_RESPONSE);
                }
                break;
            case "SitIn":
                if (callback && typeof callback === "function") {
                    // TODO service to get data
                    callback(SUCCESS_RESPONSE);
                }
                break;
            case "ConnectionPing":
                if (callback && typeof callback === "function") {
                    // TODO service to get data
                    callback(SUCCESS_RESPONSE);
                }
                break;
            case "Resume":
                if (callback && typeof callback === "function") {
                    // TODO service to get data
                    callback(SUCCESS_RESPONSE);
                }
                break;
            case "ChatSendMessage":
                if (callback && typeof callback === "function") {
                    // TODO service to get data
                    callback(SUCCESS_RESPONSE);
                }
                break;*/
        }
    };

    handleEvent = (socket) => {
        //socket.on("tournamentGameEvent", this.handleMessage);
        socket.on("tournamentGameEvent", async (message, callback) => {
            logger.debug(`Message received on socket: ${JSON.stringify(message)}`);
            //check token 
            if (environment.IS_LOAD_TESTING) {
                this.handleMessage(socket, message, callback);
            } else {
                const result = await userLoginService.checkTokenIsExpired(socket);
                if (result.isValid) {
                    logger.debug(`CHECK_TOKEN: PASSED`);
                    this.handleMessage(socket, message, callback);
                }
                else {
                    logger.debug(`CHECK_TOKEN: FAILED`);
                    callback({ success: false, info: result.message });
                }
            }
        });
        socket.on('disconnect', async (message, callback) => {
            console.log(`Got disconnect from ${socket?.playerId}!`);
            //    var i = allClients.indexOf(socket);
            //    allClients.splice(i, 1);
            try {
                let deviceType = socket.deviceType;
                let networkIp = socket.networkIp;
                if (!socket?.playerId) {
                    throw new Error("User is not logged in");
                }
                this.streamPublisher2.addToStream({
                    eventName: 'HandleOffline',
                    data: {
                        playerId: socket.playerId,
                        eventName: 'HandleOffline'
                    }
                });
                if (socket.tableIds && socket.tableIds.length > 0) {
                    for (let tableId of socket.tableIds) {
                        let dynamicStream = `${tournamentTableManager.connectorToTableManager}:${tableId}`;
                        console.log("message=========>", socket);
                        const payload =
                        {
                            eventName: "UserDisconnected",
                            eventData: {
                                playerId: socket?.playerId, channelId: tableId, deviceType, networkIp
                            }
                        };
                        await this.streamPublisher.addToDynamicStream(dynamicStream, payload);
                    }
                }

            } catch (err) {
                logger.debug(`SOMETHING WENT WRONG ${err?.message}`);
            }
        });
    };
}

export default TournamentGameEventHandler;
