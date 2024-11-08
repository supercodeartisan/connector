// with { "type": "module" } in your package.json

import {io as Client} from "socket.io-client";
import {assert, expect} from "chai";
import TournamentServer from "../../tournamentServer.js";
import {TOURNAMENT_LOBBY_DATA_KEY, USER_PROFILE_KEYS} from "./data/tournamentLobbyDataFormat.mjs";
import mockDataUtil from "./data/service/prepareMockData.mjs";
import {
    LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID, LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID,
    NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID,
    REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID, REGISTRATION_OPEN_TOURNAMENT_RECORD_ID
} from "./data/tournamentLobbyMockData.mjs";
import { basicConfig } from "../configuration.js";

describe("TournamentLobby-LATE_REGISTER", function() {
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
                await mockDataUtil.deleteTournamentRecordForLateRegistrationTest()
                await mockDataUtil.insertTournamentRecordForLateRegistrationTest()
                setTimeout(()=>{done()}, 3000)
            });
        });
    });

    after(() => {
        // mockDataUtil.deleteTournamentRecordForLateRegistrationTest();
        io.close();
        clientSocket.close();
    });

    it("In Sufficient Balance - Paid Tournament Registration", (done) => {
        mockDataUtil.updatePlayerBalance(0).then(() => {
            clientSocket.emit("tournamentLobbyEvent", {eventName: 'LateRegister', data: {
                tournamentId:LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID.toString()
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
        // return new Promise(async()=>{
        //     await mockDataUtil.updatePlayerBalance(0);
        //     clientSocket.emit("tournamentLobbyEvent", {eventName: 'LateRegister', data: {
        //             tournamentId:LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID.toString()
        //         }}, (arg) => {
        //         assert.isFalse(arg.success)
        //         assert.equal(arg.info, "Insufficient Balance");
        //         done();
        //     });
        // })
    });

    it("Valid Balance - Paid Tournament Registration", (done) => {
        mockDataUtil.updatePlayerBalance(200).then(() => {
            clientSocket.emit("tournamentLobbyEvent", {eventName: 'LateRegister', data: {
                tournamentId:LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID.toString()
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
        // return new Promise(async()=>{
        //     await mockDataUtil.updatePlayerBalance(200);
        //     clientSocket.emit("tournamentLobbyEvent", {eventName: 'LateRegister', data: {
        //             tournamentId:LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID.toString()
        //         }}, (arg) => {
        //         assert.isTrue(arg.success)
        //         clientSocket.emit("tournamentLobbyEvent", {eventName: 'GetUserProfile', data: {}}, (arg) => {
        //             assert.hasAllKeys(arg, USER_PROFILE_KEYS)
        //             // player balance was 200 before registering, and  tournament fee is 100 so balance should be 100
        //             assert.equal(arg.realChips, 100)
        //             done();
        //         });
        //     });
        // })
    });

    it("Valid Register - FREE Tournament", (done) => {
        mockDataUtil.updatePlayerBalance(200).then(() => {
            clientSocket.emit("tournamentLobbyEvent", {eventName: 'LateRegister', data: {
                tournamentId: LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID.toString()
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
        // return new Promise(async()=>{
        //     await mockDataUtil.updatePlayerBalance(200);
        //     clientSocket.emit("tournamentLobbyEvent", {eventName: 'LateRegister', data: {
        //             tournamentId:LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID.toString()
        //         }}, (arg) => {
        //         assert.isTrue(arg.success)
        //         clientSocket.emit("tournamentLobbyEvent", {eventName: 'GetUserProfile', data: {}}, (arg) => {
        //             assert.hasAllKeys(arg, USER_PROFILE_KEYS)
        //             // player balance was 200 before registering, and  FREE
        //             // tournament fee is 0 so balance should be 200
        //             assert.equal(arg.realChips, 200)
        //             done();
        //         });
        //     });
        // })

    });

    it("In-Valid - ALREADY Registered", (done) => {
        clientSocket.emit("tournamentLobbyEvent", {eventName: 'LateRegister', data: {
                tournamentId:LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID.toString()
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
    });


    it("In-Valid Late Register", (done) => {
        clientSocket.emit("tournamentLobbyEvent", {eventName: 'LateRegister', data: {
                tournamentId:NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID.toString()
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
    });
});