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

describe("MakeMove", () => {
    let clientSocket, server, io;

    before((done) => {
        this.timeout(3000);
        server = new TournamentServer();
        server.initSingleServer().then(async (ioServer) => {
            io = ioServer;
            clientSocket = new Client(`http://localhost:3000`, {
                auth : {userName: 'test001', password: "111111"}
            });
            await mockDataUtil.prepareMockForMakeMoveTest();
            done();
        });

    });

    after(async () => {
        await mockDataUtil.clearMockForMakeMoveTest();
        io.close();
        clientSocket.close();
    });


    it("Valid Move", (done) => {
        clientSocket.emit("tournamentGameEvent", {eventName: 'MakeMove', data: {
                amount: 100,
                action: "2",
                tableId: VALID_TABLE_ID
            }}, (arg) => {
            assert.isNotNull(arg);
            assert.isTrue(arg.success);
            clientSocket.on('TournamentGameTable:'+PLAYER_ID+":"+VALID_TABLE_ID, (arg) => {
                assert.equal(arg.eventName, "turn")
                assert.equal(arg.data.playerId, PLAYER_ID)
                assert.equal(arg.data.amount, 100)
                assert.equal(arg.data.action, 2)
                done();
            });
        });
    });

    it("Check Round Over", async (done) => {
        // The current player makes call action so the current preflop round gets over
        await mockDataUtil.prepareMockForMakeMoveTestRoundOver();

        clientSocket.emit("tournamentGameEvent", {eventName: 'MakeMove', data: {
                amount: 1,
                action: "2",
                tableId: VALID_TABLE_ID
            }}, (arg) => {
            assert.isNotNull(arg);
            assert.isTrue(arg.success);
            clientSocket.on('TournamentGameTable:'+PLAYER_ID+":"+VALID_TABLE_ID, (arg) => {
                assert.equal(arg.eventName, "roundOver")
                assert.equal(arg.data.roundName, "preFlop")
                done();
            });
        });
    });

    it("In-Valid Move", (done) => {
        clientSocket.emit("tournamentGameEvent", {eventName: 'MakeMove', data: {
                amount: 100,
                action: "9",
                tableId: VALID_TABLE_ID
            }}, (arg) => {
            assert.isNotNull(arg);
            //TODO validation in the client connector side
            assert.isFalse(arg.success);
            assert.equal(arg.info, "Invalid Move");
        });
    });





});