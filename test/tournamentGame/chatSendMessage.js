// with { "type": "module" } in your package.json

import {io as Client} from "socket.io-client";
import {assert} from "chai";
import TournamentServer from "../../tournamentServer.js";

import mockDataUtil from "./data/service/prepareTournamentGameMockData.js";
import {
    IN_VALID_TABLE_ID,
    IN_VALID_TABLE_STATUS_TABLE_ID,
    PLAYER_ID,
    VALID_TABLE_ID
} from "./data/tournamentGameMockData.js";
import {TOURNAMENT_LOBBY_DATA_KEY} from "../tournamentLobby/data/tournamentLobbyDataFormat";

describe("ChatSendMessage", () => {
    let clientSocket, server, io;

    before((done) => {
        this.timeout(3000);
        server = new TournamentServer();
        server.initSingleServer().then(async (ioServer) => {
            io = ioServer;
            clientSocket = new Client(`http://localhost:3000`, {
                auth : {userName: 'test001', password: "111111"}
            });
            await mockDataUtil.prepareMockForJoinTableTest();
            done();
        });

    });

    after(async () => {
        await mockDataUtil.clearMockForJoinTableTest();
        io.close();
        clientSocket.close();
    });


    it("Valid ChatSendMessage", (done) => {
        //{eventName:'SitOut', data: {tableId: "String"}}
        clientSocket.emit("tournamentGameEvent", {eventName: 'ChatSendMessage', data: {
                tableId: VALID_TABLE_ID, message: "Test Message"
            }}, (arg) => {
            assert.isNotNull(arg);
            assert.isTrue(arg.success);
            clientSocket.on('TournamentGameTable:'+VALID_TABLE_ID, (arg) => {
                assert.equal(arg.eventName, "dealerChat")
                assert.equal(arg.data.message, "Test Message")
                assert.equal(arg.data.tableId, VALID_TABLE_ID)
                done();
            });
        });
    });

    it("In-Valid ChatSendMessage", (done) => {
        clientSocket.emit("tournamentGameEvent", {eventName: 'ChatSendMessage', data: {
                tableId: IN_VALID_TABLE_STATUS_TABLE_ID, message: "Test Message"
            }}, (arg) => {
            assert.isNotNull(arg);
            //TODO validation in the client connector side
            assert.isFalse(arg.success);
            assert.equal(arg.info, "Invalid Table Status");
        });
    });




});