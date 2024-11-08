import environment from "../config/environment.js";
import {tournamentBroadcast} from "../config/streams.js";
import RedisStreamListener from "../data-layer/RedisStreamListener.js";
import autoBind from "auto-bind";
import tournamentDataFilter from "./tournamentDataFilter.js";

class TournamentBroadcastHandler {

    constructor(io) {
        this.io = io;

        // initialize stream listener
        this.streamListener = new RedisStreamListener(
            environment.REDIS_CONFIG,
            tournamentBroadcast.inStream,
            tournamentBroadcast.consumerGroupName,
            tournamentBroadcast.consumerName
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

    tournamentListResponseEventHandler(getData) {
        switch (getData.eventName) {
            case "TournamentAnnounced":
            case "TournamentRegistrationStarted":
            case "TournamentDeRegistrationClosed":
            case "TournamentStarted":
            case "TournamentLateRegistrationStarted":
            case "TournamentLateRegistrationEnded":
                this.globalBroadcast("TournamentBroadcast", getData);
                break;
            case "TournamentReEntryStarted":
            case "TournamentReEntryEnded":
                // todo: player will join tournament room
                this.tournamentBroadcast("TournamentBroadcast", getData);
                break;
        }
    }

    globalBroadcast(eventName, data) {
        delete data.registeredPlayerIds;
        data = tournamentDataFilter.preparePlayerRatio(data);
        data = tournamentDataFilter.prepareTableStackOverallData(data);
        data = tournamentDataFilter.filter(data);
        this.io.emit(eventName, data);
        //this.io.to().emit(eventName, data);
    }


    tournamentBroadcast(eventName, data) {
        const registeredPlayer = data.registeredPlayerIds;
        if (!registeredPlayer || !Array.isArray(registeredPlayer) || !registeredPlayer.length) {
            console.log("Registered player list empty. failed to broadcast");
            return;
        }
        delete data.registeredPlayerIds;
        // TODO these info should be separated as tournament list and lobby
        for (let roomId of registeredPlayer) {
            data = tournamentDataFilter.preparePlayerRatio(data);
            data = tournamentDataFilter.prepareTableStackOverallData(data);
            data = tournamentDataFilter.filter(data);
            this.io.to(roomId).emit(eventName, data);
        }
    }

    handleMessage = async (socket, message, callback) => {
        switch (message.eventName) {

        }
    };

    createMessage(eventName, userId, tournamentId) {
        return {
            eventName,
            data: {userId, tournamentId}
        };
    }

    handleEvent = (socket) => {
        socket.on("tournamentBroadcast", (message, callback) => {
            this.handleMessage(socket, message, callback);
        });
    };
}

export default TournamentBroadcastHandler;
