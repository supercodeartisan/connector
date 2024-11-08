// with { "type": "module" } in your package.json

import {io as Client} from "socket.io-client";
import {assert, expect} from "chai";
import TournamentServer from "../../tournamentServer.js";
import {TOURNAMENT_LOBBY_DATA_KEY, USER_PROFILE_KEYS} from "./data/tournamentLobbyDataFormat.mjs";
import mockDataUtil from "./data/service/prepareMockData.mjs";
import {
    IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID,
    LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID, LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID,
    NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID, RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID,
    REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID, REGISTRATION_OPEN_TOURNAMENT_RECORD_ID
} from "./data/tournamentLobbyMockData.mjs";
import { basicConfig } from "../configuration.js";

describe("TournamentLobby-Re_Entry", function(){
    this.timeout(5000);
    let clientSocket, server, io;

    before(function (done){
        this.timeout(3500);
        mockDataUtil.connectToDB().then(()=>{
            server = new TournamentServer();
            server.initSingleServer().then(async (ioServer) => {
                io = ioServer;
                clientSocket = new Client(basicConfig.SERVER_URL, {
                    auth : {userName: 'Test02', password: "111111"}
                });
                await mockDataUtil.deleteTournamentRecordForReEntryTest()
                await mockDataUtil.insertTournamentRecordForReEntryTest()
                setTimeout(()=>{done()}, 3000)
            });
        });
    });

    after(() => {
        // mockDataUtil.deleteTournamentRecordForReEntryTest();
        io.close();
        clientSocket.close();
    });

    it("In Sufficient Balance - Paid Tournament - Re-Entry", (done) => {
        mockDataUtil.updatePlayerBalance(0).then(() => {
            clientSocket.emit("tournamentLobbyEvent", {eventName: 'ReEntry', data: {
                tournamentId:RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID.toString()
            }}, (arg) => {
                assert.isTrue(arg.success)
            });
            clientSocket.once("tournamentLobbyResponseEvent", (arg) => {
                console.log(arg);
                expect(arg).to.be.an('object');
                expect(arg).to.have.property('eventName');
                expect(arg).to.have.property('data');
                expect(arg.data).to.have.property('success');
                expect(arg.data.success).to.be.eql(false);
                done();
            })
        })
    });

    it("In Valid - not allowed Re entry - Re-Entry", (done) => {
        mockDataUtil.updatePlayerBalance(0).then(() => {
            clientSocket.emit("tournamentLobbyEvent", {eventName: 'ReEntry', data: {
                tournamentId:IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID.toString()
            }}, (arg) => {
                assert.isTrue(arg.success)
            });
            clientSocket.once("tournamentLobbyResponseEvent", (arg) => {
                console.log(arg);
                expect(arg).to.be.an('object');
                expect(arg).to.have.property('eventName');
                expect(arg).to.have.property('data');
                expect(arg.data).to.have.property('success');
                expect(arg.data.success).to.be.eql(false);
                done();
            })
        })
    });

    it("Valid Balance - Paid Tournament ReEntry", (done) => {
        mockDataUtil.updatePlayerBalance(200).then(() => {
            clientSocket.emit("tournamentLobbyEvent", {eventName: 'ReEntry', data: {
                tournamentId:RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID.toString()
            }}, (arg) => {
                assert.isTrue(arg.success)
            });
            clientSocket.once("tournamentLobbyResponseEvent", (arg) => {
                console.log(arg);
                expect(arg).to.be.an('object');
                expect(arg).to.have.property('eventName');
                expect(arg).to.have.property('data');
                expect(arg.data).to.have.property('success');
                expect(arg.data.success).to.be.eql(true);
                done();
            })
        })
    });
});