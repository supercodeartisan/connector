import environment from "../config/environment.js";
import { tournamentList } from "../config/streams.js";
import RedisStreamListener from "../data-layer/RedisStreamListener.js";
import RedisStreamPublisher from "../data-layer/RedisStreamPublisher.js";
import autoBind from "auto-bind";
import tournamentDataFilter from "./tournamentDataFilter.js";
import userLoginService from '../service/userLoginService.js';
import logger from "../util/loggerUtil.js";


class TournamentListEventHandler {

    constructor(io) {
        this.io = io;

        // initialize stream listener
        this.streamListener = new RedisStreamListener(
            environment.REDIS_CONFIG,
            tournamentList.inStream,
            tournamentList.consumerGroupName,
            tournamentList.consumerName
        );

        this.streamListener.initRedis().then(() => {
            return this.streamListener.createConsumerGroup();
        }).then(() => {
            return this.streamListener.consume(this.tournamentListResponseEventHandler);
        }).catch(err => {
            console.error(err);
        });

        // initialize stream speaker
        this.streamPublisher = new RedisStreamPublisher(
            environment.REDIS_CONFIG,
            tournamentList.outStream
        );
        this.streamPublisher.initRedis().catch(err => {
            console.log("TournamentListEventHandler : Constructor : ", err);
        });

        // automatic bind "this" with the methods
        autoBind(this);

    }

    tournamentListResponseEventHandler(data) {
        if (data && data.eventName === 'Res-GetAllTournamentList') {
            /*data = tournamentDataFilter.preparePlayerData(data, data.data.requesterPlayerId);
            data = tournamentDataFilter.preparePlayerRatio(data);
            data = tournamentDataFilter.prepareTableStackOverallData(data);
            data = tournamentDataFilter.filter(data);*/
            if (data.data.response && Object.keys(data.data.response).length > 0) {
                for (let tid of Object.keys(data.data.response)) {
                    data.data.response[tid] = tournamentDataFilter.prepareAndFilter(data.data.response[tid], data.data.requesterPlayerId);
                }
            }

        } else if (data.eventName === 'Res-GetSitNGoTournamentsInStage') {
            let list = data.data.response.tournaments;
            if (list && list.length > 0) {
                for (let i = 0; i < list.length; i++) {
                    list[i] = tournamentDataFilter.prepareAndFilter(list[i], data.data.requesterPlayerId);
                }
            }
        } else if (data.eventName === 'Res-GetAllTableList') {
            let tables = data.data.response.tables;
            if (tables && Object.keys(tables).length > 0) {
                for (let tid of Object.keys(tables)) {
                    tables[tid] = tournamentDataFilter.prepareAndFilter(tables[tid], data.data.requesterPlayerId);
                }
            }
        } else if (data.eventName === 'Res-GetSitNGoStages') {

            if (data.data.response && Object.keys(data.data.response).length > 0) {
                for (let i in data.data.response) {
                    if (data.data.response[i].tournaments && data.data.response[i].tournaments.length > 0) {
                        for (let j in data.data.response[i].tournaments) {
                            data.data.response[i].tournaments[j] = tournamentDataFilter.prepareAndFilter(data.data.response[i].tournaments[j], data.data.requesterPlayerId);
                        }
                    }
                }
            }
        }
        // // // // // // // 
        if (data.eventName == 'changePlayerMute' || data.eventName == 'getPlayerMute') {
            this.io.to(data.data.requesterPlayerId).emit("tournamentGameEvent", data);

        } else {
                this.io.to(data.data.requesterPlayerId).emit("tournamentListResponseEvent", data);    
        }
        
    }

    handleMessage = async (socket, message, callback) => {
        let deviceType = socket.deviceType;
        let networkIp = socket.networkIp;
        switch (message.eventName) {
            case "GetAllTournamentList":
                try {
                    // socket.join('TournamentsList');
                    const payload = this.createMessage("GetAllTournamentList", socket?.userId, null, deviceType, networkIp);
                    console.log(payload);
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (error) {
                    console.log(error);
                    callback({ success: false, info: error });
                }
                break;
            case "GetUserProfile":
                try {
                    const payload = await this.createMessage("GetUserProfile", socket?.userId, message?.data?.tournamentId, deviceType, networkIp);
                    if (!payload.data.userId) {
                        throw new Error("User is not logged in");
                    }
                    await this.blockGuest(payload.data.userId);
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (err) {
                    console.log(err);
                    callback({ success: false, info: err?.message });
                }
                break;
            case "GetSitNGoStages":
                try {
                    const payload = this.createMessage("GetSitNGoStages", socket?.userId);
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (error) {
                    console.log(error);
                    callback({ success: false, info: error });
                }
                break;
            case "GetSitNGoTournamentsInStage":
                try {
                    const payload = this.createMessage("GetSitNGoTournamentsInStage", socket?.userId);
                    payload.data.stage = message.data?.stage;
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (error) {
                    console.log(error);
                    callback({ success: false, info: error });
                }
                break;
            case "CreateSitNGo":
                try {
                    const payload = {
                        eventName: "CreateSitNGo",
                        data: {
                            playerId: socket?.userId,
                            data: message.data,
                        }
                    };
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (err) {
                    console.log(err);
                    callback({ success: false, info: error });
                }
                break;
            case "UpdateSitNGo":
                try {
                    const payload = {
                        eventName: "UpdateSitNGo",
                        data: {
                            playerId: socket?.userId,
                            data: message.data,
                        }
                    };
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (err) {
                    console.log(err);
                    callback({ success: false, info: error });
                }
                break;
            case "DeleteSitNGo":
                try {
                    const payload = {
                        eventName: "DeleteSitNGo",
                        data: {
                            playerId: socket?.userId,
                            data: message.data,
                        }
                    };
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (err) {
                    console.log(err);
                    callback({ success: false, info: error });
                }
                break;
            case "GetMySitNGo":
                try {
                    const payload = this.createMessage("GetMySitNGo", socket?.userId);
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (error) {
                    console.log(error);
                    callback({ success: false, info: error });
                }
                break;
            case "GetAllTableList":
                try {
                    const payload = this.createMessage("GetAllTableList", socket?.userId);
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (error) {
                    console.log(error);
                    callback({ success: false, info: error });
                }
                break;
            // // // // // // // 
            case "changePlayerMute":
            case "getPlayerMute":
            case "ManualStartTournament":
            case "AddHostMessage":
            case "GetListPrivateTournamentApprove":
            case "CustomChips":
            case "ApprovePlayer":
            case "CancelRequestJoinTournament":
            case "ListTableFelt":
            case "ListImageTableFelt":
            case "CreateTableFelt":
            case "EditPrivateTournament":
            case "GetPrivateTournament":
            case "GetListPrivateTournament":
            case "CreatePrivateTournament":
            case "GetATournamentDetails":
            case "JoinAPrivateTournamentByInviteCode":
            case "GetListPrivateTournamentYouJoined":
            case "GetListPrivateTournamentPlayersRequestsToYou":
            case "SetAutoApproval":
                try {
                    await this.streamPublisher.addToStream({ ...message, data: { ...message.data, playerId: socket?.userId, eventName: message.eventName } });
                    callback({ success: true });
                } catch (error) {
                    console.log(error);
                    callback({ success: false, info: error });
                }
                break;
        }
    };

    async blockGuest(userId) {
        if (typeof userId === "string" && userId.startsWith("guest")) {
            throw new Error("Guest user are not allowed for this event");
        }
    }
    createMessage(eventName, userId, tournamentId, deviceType, networkIp) {
        return {
            eventName,
            data: { userId, tournamentId, deviceType, networkIp }
        };
    }

    handleEvent(socket) {
        socket.on("tournamentListEvent", async (message, callback) => {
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
                    let message = result.message;
                    if (result.message == 'jwt expired') message = "Your session has expired. Please reload the game to continue!";
                    callback({ success: false, info: message });
                }
            }
        });
    };
}

export default TournamentListEventHandler;
