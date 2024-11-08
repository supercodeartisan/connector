import TournamentListEventHandler from "./tournamentListEventHandler.js";
import BuddyEventHandler from "./buddyEventHandler.js";
import TournamentLobbyEventHandler from "./tournamentLobbyEventHandler.js";
import TournamentGameEventHandler from "./tournamentGameEventHandler.js";
//import TournamentBroadcastHandler from "./tournamentBroadcastHandler.js";
import GameCommonBroadcastHandler from "./gameCommonBroadcastHandler.js";
import GameEventBroadcastHandler from "./gameEventBroadcastHandler.js";

class UserEventHandler {

    constructor(io) {
        this.io = io;
        this.tournamentListEventHandler = new TournamentListEventHandler(this.io);
        this.buddyEventHandler = new BuddyEventHandler(this.io);
        this.tournamentLobbyEventHandler = new TournamentLobbyEventHandler(this.io);
        this.tournamentGameEventHandler = new TournamentGameEventHandler(this.io);

        //this.tournamentBroadcastHandler = new TournamentBroadcastHandler(this.io);
        this.gameCommonBroadcastHandler = new GameCommonBroadcastHandler(this.io);
        this.gameEventBroadcastHandler = new GameEventBroadcastHandler(this.io);
    }

    handleEvent = (socket) => {
        //"tournamentListEvent"
        this.tournamentListEventHandler.handleEvent(socket);
        //"buddyEventHandler"
        this.buddyEventHandler.handleEvent(socket);
        //"tournamentLobbyEvent"
        this.tournamentLobbyEventHandler.handleEvent(socket);
        //"tournamentGameEvent"
        this.tournamentGameEventHandler.handleEvent(socket);
        //this.tournamentBroadcastHandler.handleEvent(socket);
    };
}


export default UserEventHandler;
