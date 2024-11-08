import environment from "../config/environment.js";
import {tournamentBroadcast} from "../config/streams.js";
import RedisStreamListener from "../data-layer/RedisStreamListener.js";
import autoBind from "auto-bind";
import tournamentDataFilter from "./tournamentDataFilter.js";
import {tournamentTableManager} from "../config/streams.js";

class GameEventBroadcastHandler {

    constructor(io) {
        this.io = io;

        this.streamListener = new RedisStreamListener(
            environment.REDIS_CONFIG,
            tournamentTableManager.gameEventStream,
            tournamentTableManager.gameEventConsumerGroupName,
            tournamentTableManager.gameEventConsumerName
        );

        this.streamListener.initRedis().then(() => {
            return this.streamListener.createConsumerGroup();
        }).then(() => {
            return this.streamListener.consume(this.tournamentListResponseEventHandler);
        }).catch(err => {
            console.error(err);
        });
        autoBind(this);

    }

    async tournamentListResponseEventHandler(data) {
        //this.io.emit(data.eventName, data);
        if(data.eventName === 'joinChannelResponse'){
            //TODO-DONE need tournament ID in the JoinTable response
            let tournamentId = data.tournamentId;
            let playerId = data.playerId;
            let tableId = data.channelId;
            let sockets = await this.io.in(playerId).fetchSockets();
            for (let tempSocket of sockets) {
                if (tempSocket && tempSocket.playerId === "" + playerId) {
                    // if (tempSocket.spectatorTableId) {
                    //     let oldTableId = tempSocket.spectatorTableId;
                    //     tempSocket.leave(`${oldTableId}`);
                    //     tempSocket.leave(`${oldTableId}:${playerId}`);
                    //   //  tempSocket.leave(`${tournamentId}:Elimination:${playerId}`);
                    // }
                    tempSocket.spectatorTableId = tableId;
                    tempSocket.tableIds = tempSocket.tableIds || [];
                    tempSocket.tableIds.push(tableId)
                    tempSocket.join(data.eventTo);
                    tempSocket.join(`${tableId}`);
                    tempSocket.join(`${tableId}:${playerId}`);
                }
            }
        }else  if(data.eventName === 'enterChannelResponse'){
            //TODO-DONE need tournament ID in the JoinTable response
            let tournamentId = data.tournamentId;
            let playerId = data.playerId;
            let tableId = data.channelId;
            let sockets = await this.io.in(playerId).fetchSockets();
            for (let tempSocket of sockets) {
                if (tempSocket && tempSocket.playerId === "" + playerId) {
                    // if (tempSocket.tableId) {
                    //     let oldTableId = tempSocket.tableId;
                    //     tempSocket.leave(`${oldTableId}`);
                    //     tempSocket.leave(`${oldTableId}:${playerId}`);
                    //     //  tempSocket.leave(`${tournamentId}:Elimination:${playerId}`);
                    // }
                    tempSocket.tableIds = tempSocket.tableIds || [];
                    tempSocket.tableIds.push(tableId)
                    tempSocket.join(data.eventTo);
                    tempSocket.join(`${tableId}`);
                    tempSocket.join(`${tableId}:${playerId}`);
                }
            }
        } else if(data.eventName === 'leaveTableResponse'){
            let playerId = data.playerId;
            let tableId = data.channelId;
            let sockets = await this.io.in(playerId).fetchSockets();
            for (let tempSocket of sockets) {
                if (tempSocket && tempSocket.playerId === "" + playerId) {
                    if (tempSocket.tableIds&&tempSocket.tableIds.indexOf(tableId)>=0) {
                        console.log("remove socket for "+playerId);
                        let oldTableId = tempSocket.tableId;
                        tempSocket.tableIds.splice(tempSocket.tableIds.indexOf(tableId),1)
                        tempSocket.leave(`${oldTableId}`);
                        tempSocket.leave(`${oldTableId}:${playerId}`);
                    }
                }
            }
        }
        else if(data.eventName === 'tableReady'){
            let playerId = data.playerId;
            let sockets = await this.io.in(playerId).fetchSockets();
            for (let tempSocket of sockets) {
                if (tempSocket && tempSocket.playerId === "" + playerId) {
                    tempSocket.join(data.eventTo);
                }
            }
        } else if (data.eventName == "eliminated") {
            if (data.msg&&data.msg.tableId) {
                let playerId = data.playerId;
                let sockets = await this.io.in(playerId).fetchSockets();
                for (let tempSocket of sockets) {
                    if (tempSocket && tempSocket.playerId === "" + playerId) {
                        tempSocket.leave(data.msg.tableId);
                        tempSocket.tableIds.splice(tempSocket.tableIds.indexOf(data.msg.tableId),1)
                    }
                }
            }
        }
        this.io.to(data.eventTo).emit(data.eventTo, data);
    }

}

export default GameEventBroadcastHandler;
