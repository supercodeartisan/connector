import environment from "../config/environment.js";
import {tournamentBroadcast} from "../config/streams.js";
import RedisStreamListener from "../data-layer/RedisStreamListener.js";
import autoBind from "auto-bind";
import tournamentDataFilter from "./tournamentDataFilter.js";
import {tournamentTableManager} from "../config/streams.js";
import tournamentDataService from "../service/tournamentDataService.js";

class GameCommonBroadcastHandler {

    constructor(io) {
        this.io = io;

        this.streamListener = new RedisStreamListener(
            environment.REDIS_CONFIG,
            tournamentTableManager.commonStream,
            tournamentTableManager.commonConsumerGroupName,
            tournamentTableManager.commonConsumerName
        );

        this.streamListener.initRedis().then(() => {
            return this.streamListener.createConsumerGroup();
        }).then(() => {
            return this.streamListener.consume(this.tournamentListResponseEventHandler);
        }).catch(err => {
            console.error(err);
        });

        // automatic bind "this" with the methods
        autoBind(this);

    }

    async tournamentListResponseEventHandler(data) {
        console.log("tournamentListResponseEventHandler", data);
        // TODO-Done When player not yer joined need to be handled.
        if (data.eventTo && data.eventTo.indexOf("NewTable") > -1) {
            let playerId = data.eventData.playerId;
            let tournamentId = data.eventData.tournamentId;
            let tableId = data.eventData.tableId;
            let sockets = await this.io.in(playerId).fetchSockets();
            for (let tempSocket of sockets) {
                if (tempSocket && tempSocket.playerId === "" + playerId) {
                    // if (tempSocket.tableId) {
                    //     let oldTableId = tempSocket.tableId;
                    //     tempSocket.leave(`${oldTableId}`);
                    //     tempSocket.leave(`${oldTableId}:${playerId}`);
                    //     tempSocket.leave(`${tournamentId}:NewTable:${playerId}`);
                    // }
                    tempSocket.tableIds = tempSocket.tableIds || [];
                    tempSocket.tableIds.push(tableId)
                    tempSocket.join(data.eventTo);
                    tempSocket.join(`${tableId}`);
                    tempSocket.join(`${tableId}:${playerId}`);
                }
            }

            this.io.to(data.eventTo).emit(data.eventTo, data);
        } else if (data.eventTo && data.eventTo.indexOf("Elimination") > -1) {
            let playerId = data.eventData.playerId;
            let tournamentId = data.eventData.tournamentId;
            let tableId = data.eventData.tableId;
            let sockets = await this.io.in(playerId).fetchSockets();
            for (let tempSocket of sockets) {
                if (tempSocket && tempSocket.playerId === "" + playerId) {
                    tempSocket.tableIds = tempSocket.tableIds || [];
                    if (tempSocket.tableIds.indexOf(tableId)>=0) {
                        let oldTableId = tableId;
                        tempSocket.leave(`${oldTableId}`);
                        tempSocket.leave(`${oldTableId}:${playerId}`);
                        tempSocket.leave(`${tournamentId}:Elimination:${playerId}`);
                        tempSocket.tableIds.splice(tempSocket.tableIds.indexOf(tableId),1)
                    }
                    
                    tempSocket.join(data.eventTo);
                    tempSocket.leave(`${tableId}`);
                    tempSocket.leave(`${tableId}:${playerId}`);
                }
            }

            this.io.to(data.eventTo).emit(data.eventTo, data);
        } else if (data.eventTo === "Tournament:Refresh") {
            let tournamentId = data.eventData.tournamentId;
            let tournamentData = await tournamentDataService.getTournamentDetails(tournamentId);
            tournamentData = JSON.parse(tournamentData);
            tournamentData = tournamentDataFilter.preparePlayerRatio(tournamentData);
            tournamentData = tournamentDataFilter.prepareTableStackOverallData(tournamentData);
            let sockets = await this.io.fetchSockets();
            
            for (let tempSocket of sockets) {
                if (tempSocket && tempSocket.playerId) {
                    const tournamentDataToSend = tournamentDataFilter.prepareAndFilter(tournamentData, tempSocket.playerId);
                    tempSocket.join(`Tournament:Refresh:${tempSocket.playerId}`);
                    this.io.to(`Tournament:Refresh:${tempSocket.playerId}`).emit("Tournament:Refresh", tournamentDataToSend);
                }
            }
        }else if (data.eventTo === "Tournament:Update") {
            let sockets = await this.io.fetchSockets();
            for (let tempSocket of sockets) {
                if (tempSocket && tempSocket.playerId) {
                   
                    tempSocket.join(`Tournament:Update:${tempSocket.playerId}`);
                    this.io.to(`Tournament:Update:${tempSocket.playerId}`).emit("Tournament:Update", data.eventData);
                }
            }
        }
        else if (data.eventTo === "Tournament:AddOn") {
            let sockets = await this.io.fetchSockets();
            for (let tempSocket of sockets) {
                if (tempSocket && tempSocket.playerId) {
                   
                    tempSocket.join(`Tournament:AddOn:${tempSocket.playerId}`);
                    this.io.to(`Tournament:AddOn:${tempSocket.playerId}`).emit("Tournament:AddOn", data.eventData);
                }
            }
        }
        else if (data.eventTo === "Tournament:Closed") {
            let tournamentId = data.eventData.tournamentId;
            let tournamentData = await tournamentDataService.getTournamentDetails(tournamentId);
            //tournamentData = tournamentDataFilter.preparePlayerRatio(tournamentData);
            //tournamentData = tournamentDataFilter.prepareTableStackOverallData(tournamentData);
            let sockets = await this.io.fetchSockets();
            tournamentData = JSON.parse(tournamentData);
            for (let tempSocket of sockets) {
                if (tempSocket && tempSocket.playerId) {
                    tournamentData = tournamentDataFilter.prepareAndFilter(tournamentData, tempSocket.playerId);
                    tempSocket.join(`Tournament:Closed:${tempSocket.playerId}`);
                    this.io.to(`Tournament:Closed:${tempSocket.playerId}`).emit("Tournament:Closed", tournamentData);
                }
            }
        } else if (data.eventTo === "Tournament:Break") {
            this.io.to("Tournament:Break").emit("Tournament:Break", data.eventData);
        } else if (data.eventTo === "Tournament:Removed") {
            this.io.to("Tournament:Removed").emit("Tournament:Removed", data.eventData);
        
        } else if (data.eventTo === "Tournament:DealMaking") {
            console.log("here here here");
            this.io.to("Tournament:DealMaking").emit("Tournament:DealMaking", data.eventData);
        }        
        else if (data.eventTo.indexOf("turnBroadcast") >= 0) {
            this.io.to(data.eventTo).emit(data.eventTo, data);
        }
    }

}

export default GameCommonBroadcastHandler;
