// with { "type": "module" } in your package.json

import {io as Client} from "socket.io-client";
import {assert} from "chai";
import TournamentServer from "../../tournamentServer.js";

import mockDataUtil from "./data/service/prepareTournamentGameMockData.js";
import {IN_VALID_TABLE_ID, IN_VALID_TABLE_STATUS_TABLE_ID, VALID_TABLE_ID} from "./data/tournamentGameMockData.js";

describe("JoinTable", () => {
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



    it("Valid Table", (done) => {
        clientSocket.emit("tournamentGameEvent", {eventName: 'JoinTable', data: {
                tableId: VALID_TABLE_ID
            }}, (arg) => {
            assert.isNotNull(arg);
            assert.isTrue(arg.success)
            //TODO add field level value check
            done();
        });
    });

    it("In-Valid Table", (done) => {
        clientSocket.emit("tournamentGameEvent", {eventName: 'JoinTable', data: {
                tableId: IN_VALID_TABLE_ID
            }}, (arg) => {
            assert.isNotNull(arg);
            assert.isFalse(arg.success)
            assert.equal(arg.info, 'Invalid table Id');
            done();
        });
    });

    it("In-Valid Table Status", (done) => {
        clientSocket.emit("tournamentGameEvent", {eventName: 'JoinTable', data: {
                tableId: IN_VALID_TABLE_STATUS_TABLE_ID
            }}, (arg) => {
            assert.isNotNull(arg);
            assert.isFalse(arg.success)
            assert.equal(arg.info, 'Invalid table Status');
            done();
        });
    });


});