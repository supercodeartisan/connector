import logger from "../util/loggerUtil.js";
import environment from "../config/environment.js";
import chalk from "chalk";
import RedisStreamListener from "../data-layer/RedisStreamListener.js";
import {tournamentLobby} from "../config/streams.js";
import RedisStreamPublisher from "../data-layer/RedisStreamPublisher.js";
import userLoginService from '../service/userLoginService.js';


const {red} = chalk;
import autoBind from "auto-bind";
import tournamentDataFilter from "./tournamentDataFilter.js";

class TournamentLobbyEventHandler {

    constructor(io) {
        this.io = io;

        // initialize stream listener
        this.streamListener = new RedisStreamListener(
            environment.REDIS_CONFIG,
            tournamentLobby.inStream,
            tournamentLobby.consumerGroupName,
            tournamentLobby.consumerName
        );

        /*`${tournamentLobby.consumerGroupName}-${new Date().getTime()}`,
            `${tournamentLobby.consumerName}-${new Date().getTime()}`*/
        this.streamListener.initRedis().then(() => {
            return this.streamListener.createConsumerGroup();
        }).then(() => {
            return this.streamListener.consume(this.tournamentLobbyResponseEventHandler);
        }).catch(err => {
            console.error(err);
        });

        // initialize stream speaker
        this.streamPublisher = new RedisStreamPublisher(
            environment.REDIS_CONFIG,
            tournamentLobby.outStream
        );
        this.streamPublisher.initRedis().catch(err => {
            console.log("TournamentLobbyEventHandler : Constructor : ", err);
        });
        // automatic bind "this" to the methods
        autoBind(this);
    }

    tournamentLobbyResponseEventHandler(data) {

        if (data && data.eventName === "Res-GetTournamentData" && data.data.response && data.data.response["_id"]) {
            let tournamentData = data.data.response
            tournamentData = tournamentDataFilter.preparePlayerRatio(tournamentData);
            tournamentData = tournamentDataFilter.prepareTableStackOverallData(tournamentData);
            data.data.response = tournamentDataFilter.prepareAndFilter(tournamentData, data.data.requesterPlayerId);
        }

        this.io.to(data.data.requesterPlayerId).emit("tournamentLobbyResponseEvent", data);
    }

    async handleMessage(socket, message, callback) {
        let deviceType = socket.deviceType;
        let networkIp = socket.networkIp;

        switch (message.eventName) {
            case "GetTournamentData":
                try {
                    const payload = await this.createMessage("GetTournamentData", socket?.playerId, message?.data?.tournamentId, deviceType, networkIp);
                    if (!payload.data.tournamentId) {
                        throw new Error("Tournament Id is missing");
                    }
                    await this.streamPublisher.addToStream(payload);
                    callback({success: true});
                } catch (err) {
                    console.log(err);
                    callback({success: false, info: error});
                }
                break;
            case "GetUserProfile":
                try {
                    const payload = await this.createMessage("GetUserProfile", socket?.playerId, message?.data?.tournamentId, deviceType, networkIp);
                    if (!payload.data.playerId) {
                        throw new Error("User is not logged in");
                    }
                    await this.blockGuest(payload.data.playerId);
                    await this.streamPublisher.addToStream(payload);
                    callback({success: true});
                } catch (err) {
                    console.log(err);
                    callback({ success: false, info: err?.message });
                }
                break;
            case "Register":
                try {
                    const payload = await this.createRegisterMessage("Register", socket?.playerId, message?.data?.tournamentId, message?.data?.password, deviceType, networkIp);
                    await this.validateData(payload.data);
                    await this.blockGuest(payload.data.playerId);
                    await this.streamPublisher.addToStream(payload);
                    callback({success: true});
                } catch (err) {
                    console.log(err);
                    callback({success: false, info: err});
                }
                break;
            case "LateRegister":
                try {
                    const payload = await this.createRegisterMessage("LateRegister", socket?.playerId, message?.data?.tournamentId, message?.data?.password, deviceType, networkIp);
                    await this.validateData(payload.data);
                    await this.blockGuest(payload.data.playerId);
                    await this.streamPublisher.addToStream(payload);
                    callback({success: true});
                } catch (err) {
                    console.log(err);
                    callback({success: false, info: err});
                }
                break;
            case "RegisterSNG":
                try {
                    const payload = await this.createMessage("RegisterSNG", socket?.playerId, message?.data?.tournamentId, deviceType, networkIp);
                    await this.validateData(payload.data);
                    await this.blockGuest(payload.data.playerId);
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (err) {
                    console.log(err);
                    callback({ success: false, info: err });
                }
                break;
            // RegisterSpinAndGo   
            case "RegisterSpinAndGo":
                try {
                    const payload = await this.createMessage("RegisterSpinAndGo", socket?.playerId, message?.data?.tournamentId, deviceType, networkIp);
                    await this.validateData(payload.data);
                    await this.blockGuest(payload.data.playerId);
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (err) {
                    console.log(err);
                    callback({ success: false, info: err });
                }
                break;
            case "ReEntry":
                try {
                    const payload = await this.createRegisterMessage("ReEntry", socket?.playerId, message?.data?.tournamentId, message?.data?.password, deviceType, networkIp);
                    await this.validateData(payload.data);
                    await this.blockGuest(payload.data.playerId);
                    await this.streamPublisher.addToStream(payload);
                    callback({success: true});
                } catch (err) {
                    console.log(err);
                    callback({success: false, info: err});
                }
                break;
            case "Deregister":
                try {
                    const payload = await this.createMessage("Deregister", socket?.playerId, message?.data?.tournamentId, deviceType, networkIp);
                    await this.validateData(payload.data);
                    await this.blockGuest(payload.data.playerId);
                    await this.streamPublisher.addToStream(payload);
                    callback({success: true});
                } catch (err) {
                    console.log(err);
                    callback({success: false, info: err});
                }
                break;
            case "ReBuy":
                try {
                    const payload = await this.createMessage("ReBuy", socket?.playerId, message?.data?.tournamentId, deviceType, networkIp);
                    await this.validateData(payload.data);
                    await this.blockGuest(payload.data.playerId);
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (err) {
                    console.log(err);
                    callback({ success: false, info: err });
                }
                break;
            case "AddOn":
                try {
                    const payload = await this.createMessage("AddOn", socket?.playerId, message?.data?.tournamentId, deviceType, networkIp);
                    await this.validateData(payload.data);
                    await this.blockGuest(payload.data.playerId);
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (err) {
                    console.log(err);
                    callback({ success: false, info: err });
                }
                break;

            case "confirmDealMaking":
                try {
                    const payload = await this.createMessageForDealMaking(
                        "confirmDealMaking", 
                        socket?.playerId, 
                        message?.data?.tournamentId, 
                        deviceType, 
                        networkIp,
                        message?.data?.answer, 
                    );
                    console.log(" message?.data",  message?.data)
                    await this.validateData(payload.data);
                    await this.validateConfirmDealMakingAnswerData(payload.data);
                    await this.blockGuest(payload.data.playerId);
                    await this.streamPublisher.addToStream(payload);
                    callback({ success: true });
                } catch (err) {
                    console.log(err);
                    callback({ success: false, info: err });
                }
                break;
        }
    }

    async createMessage(eventName, playerId, tournamentId, deviceType, networkIp) {
        return {
            eventName,
            data: {playerId, tournamentId, deviceType, networkIp}
        };
    }

    async createMessageForDealMaking(eventName, playerId, tournamentId, deviceType, networkIp, answer) {
        return {
            eventName,
            data: {playerId, tournamentId, deviceType, networkIp, answer}
        };
    }

    async createRegisterMessage(eventName, playerId, tournamentId, password, deviceType, networkIp) {
        return {
            eventName,
            data: {playerId, tournamentId, deviceType, networkIp, password}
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

    validateConfirmDealMakingAnswerData(data) {
        return new Promise((resolve, reject) => {
            if (!data.answer || !["YES", "NO"].includes(String(data.answer))) {
                reject("Answer must be YES or NO");
            }          
            resolve();
        });
    }

    async blockGuest(playerId) {
        if (typeof playerId === "string" && playerId.startsWith("guest")) {
            throw new Error("Guest user are not allowed for this event");
        }
    }

    handleEvent(socket) {
        socket.on("tournamentLobbyEvent", async (message, callback) => {
            // console.log(red('Request on Socket - ', JSON.stringify(message)));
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
                    let message = result.message;
                    if (result.message == 'jwt expired') message = "Your session has expired. Please reload the game to continue!";
                    callback({ success: false, info: message });
                }
            }

        });
    };

}

export default TournamentLobbyEventHandler;
