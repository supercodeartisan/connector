// with { "type": "module" } in your package.json

import {io as Client} from "socket.io-client";
import {assert, expect} from "chai";
import TournamentServer from "../../tournamentServer.js";
import {TOURNAMENT_LOBBY_DATA_KEY, USER_PROFILE_KEYS} from "./data/tournamentLobbyDataFormat.mjs";
import mockDataUtil from "./data/service/prepareMockData.mjs";
import {
    NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID,
    REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD,
    REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID,
    REGISTRATION_OPEN_TOURNAMENT_RECORD_ID
} from "./data/tournamentLobbyMockData.mjs";
import { basicConfig } from "../configuration.js";

describe("TournamentLobby-DE-REGISTER", () => {
    let clientSocket, server, io;

    before(function(done){
        this.timeout(3500);
        mockDataUtil.connectToDB().then(()=>{
            server = new TournamentServer();
            server.initSingleServer().then(async (ioServer) => {
                io = ioServer;
                clientSocket = new Client(basicConfig.SERVER_URL, {
                    auth : {userName: 'Test02', password: "111111"}
                });
                await mockDataUtil.deleteTournamentRecordForRegistrationTest();
                await mockDataUtil.insertTournamentRecordForRegistrationTest();
                setTimeout(()=>{done()}, 3000)
            });
        });

    });

    after(() => {
        // mockDataUtil.deleteTournamentRecordForRegistrationTest();
        io.close();
        clientSocket.close();
    });

    it("Valid - Free Tournament De-Registration", (done) => {
        mockDataUtil.updatePlayerBalance(200).then(() => {
            clientSocket.emit("tournamentLobbyEvent", {eventName: 'Register', data: {
                tournamentId:REGISTRATION_OPEN_TOURNAMENT_RECORD_ID.toString(),
            }}, (arg) => {
                assert.isTrue(arg.success);
            });

            clientSocket.once("tournamentLobbyResponseEvent", (arg) => {
                console.log(arg);
                expect(arg).to.be.an('object');
                expect(arg).to.have.property('eventName');
                expect(arg).to.have.property('data');
                expect(arg.data).to.have.property('success');
                expect(arg.data.success).to.be.eql(true);

                clientSocket.emit("tournamentLobbyEvent", {eventName: 'Deregister', data: {
                    tournamentId:REGISTRATION_OPEN_TOURNAMENT_RECORD_ID.toString(),
                }}, (arg) => {
                    assert.isTrue(arg.success);
                });

                clientSocket.once("tournamentLobbyResponseEvent", (arg) => {
                    console.log(arg);
                    expect(arg).to.be.an('object');
                    expect(arg).to.have.property('eventName');
                    expect(arg).to.have.property('data');
                    expect(arg.data).to.have.property('success');
                    expect(arg.data.success).to.be.eql(true);
                    done();
                });
            });
        });
    });

    it("Valid - Paid Tournament De-Registration", (done) => {
        mockDataUtil.updatePlayerBalance(200).then(() => {
            clientSocket.emit("tournamentLobbyEvent", {eventName: 'Register', data: {
                tournamentId:REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID.toString(),
            }}, (arg) => {
                assert.isTrue(arg.success);
            });

            clientSocket.once("tournamentLobbyResponseEvent", (arg) => {
                console.log(arg);
                expect(arg).to.be.an('object');
                expect(arg).to.have.property('eventName');
                expect(arg).to.have.property('data');
                expect(arg.data).to.have.property('success');
                expect(arg.data.success).to.be.eql(true);

                clientSocket.emit("tournamentLobbyEvent", {eventName: 'Deregister', data: {
                    tournamentId:REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID.toString(),
                }}, (arg) => {
                    assert.isTrue(arg.success);
                });

                clientSocket.once("tournamentLobbyResponseEvent", (arg) => {
                    console.log(arg);
                    expect(arg).to.be.an('object');
                    expect(arg).to.have.property('eventName');
                    expect(arg).to.have.property('data');
                    expect(arg.data).to.have.property('success');
                    expect(arg.data.success).to.be.eql(true);
                    done();
                });
            });
        });
    });

    it("In Valid - Tournament De-Registration", (done) => {
        clientSocket.emit("tournamentLobbyEvent", {eventName: 'Deregister', data: {
            tournamentId:REGISTRATION_OPEN_TOURNAMENT_RECORD_ID.toString()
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
        });
    });

});