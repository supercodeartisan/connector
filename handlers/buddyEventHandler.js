import environment from "../config/environment.js";
import { buddyList } from "../config/streams.js";
import RedisStreamListener from "../data-layer/RedisStreamListener.js";
import RedisStreamPublisher from "../data-layer/RedisStreamPublisher.js";
import autoBind from "auto-bind";
import userLoginService from '../service/userLoginService.js';
import logger from "../util/loggerUtil.js";


class BuddyEventHandler {

    constructor(io) {
        this.io = io;

        // initialize stream listener
        this.streamListener = new RedisStreamListener(
            environment.REDIS_CONFIG,
            buddyList.inStream,
            buddyList.consumerGroupName,
            buddyList.consumerName
        );

        this.streamListener.initRedis().then(() => {
            return this.streamListener.createConsumerGroup();
        }).then(() => {
            return this.streamListener.consume(this.buddyEventHandler);
        }).catch(err => {
            console.error(err);
        });

        // initialize stream speaker
        this.streamPublisher = new RedisStreamPublisher(
            environment.REDIS_CONFIG,
            buddyList.outStream
        );
        this.streamPublisher.initRedis().catch(err => {
            console.log("BuddyEventHandler : Constructor : ", err);
        });

        // automatic bind "this" with the methods
        autoBind(this);

    }

    buddyEventHandler(data) {
        // // // // // // // 
        this.io.to(data.data.requesterPlayerId).emit("buddyResponseEvent", data);
    }

    handleMessage = async (socket, message, callback) => {
        switch (message.eventName) {
            case "InviteBuddy":
            case "RemoveBuddy":
            case "MyBuddies":
            case "HandleBuddyRequest":
            case "RemoveRequest":
            case "ListRequestReceive":
            case "ListRequestSent":
            case "SendBuddyRequest":
            case "FindPlayer":
            case "ConfigBuddyRequest":
            case "UserInfo":
                try {
                    console.log({ ...message, data: { ...message.data, playerId: socket?.userId, eventName: message.eventName } });
                    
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
        this.streamPublisher.addToStream({
            eventName: 'HandleOnline',
            data: {
                playerId: socket.userId,
                eventName: 'HandleOnline'
            }
        });
        socket.on("buddyEvent", async (message, callback) => {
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

export default BuddyEventHandler;
