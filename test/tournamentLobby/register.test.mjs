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
import chalk from 'chalk';
const {red} = chalk;

describe("TournamentLobby-REGISTER", function(){
    this.timeout(5000);
    let clientSocket, server, io;

    before(function(done){
        mockDataUtil.connectToDB().then(()=>{
            server = new TournamentServer();
            server.initSingleServer().then(async (ioServer) => {
                io = ioServer;
                clientSocket = new Client(basicConfig.SERVER_URL, {
                    auth : {userName: 'Test02'}
                });
                try{
                    await mockDataUtil.deleteTournamentRecordForRegistrationTest();
                    await mockDataUtil.insertTournamentRecordForRegistrationTest();
                } catch (err) {
                    console.log(err);
                }
                setTimeout(()=>{done()}, 3000)
            });
        }).catch(err => {
            console.log(err);
        });

    });

    after(() => {
        //mockDataUtil.deleteTournamentRecordForRegistrationTest();
        io.close();
        clientSocket.close();
    });

    it("Should faild to register. player has insufficient balance and he want to register for a paid tournament.", (done) => {
        mockDataUtil.updatePlayerBalance(0).then(() => {
            clientSocket.emit("tournamentLobbyEvent", {eventName: 'Register', data: {
                tournamentId:REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID.toString()
            }}, (arg) => {
                assert.isTrue(arg.success);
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
        }).catch(err => {
            console.log(err);
        });
    });

    it("Should successfully register. player has enough balance to register for a paid tournament", (done) => {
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
                done();
            });
        })
    });

    it("Should register successfully. It is a free tournament and anybody can register.", (done) => {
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
                done();
            });
        });
    });

    it("Should failed to register becasue player is already registered", (done) => {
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
            expect(arg.data.success).to.be.eql(false);
            done();
        });
    });

    it("Should faild to register because tournament is is not open for registration", (done) => {
        clientSocket.emit("tournamentLobbyEvent", {eventName: 'Register', data: {
                tournamentId:NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID.toString(),
            }}, (arg) => {
            assert.isTrue(arg.success);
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