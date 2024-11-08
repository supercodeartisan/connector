// with { "type": "module" } in your package.json

import {io as Client} from "socket.io-client";
import {assert, expect} from "chai";
import TournamentServer from "../../tournamentServer.js";
import {TOURNAMENT_LOBBY_DATA_KEY} from "./data/tournamentLobbyDataFormat.mjs";
import mockDataUtil from "./data/service/prepareMockData.mjs";
import {TOURNAMENT_BASE_ID} from "./data/tournamentLobbyMockData.mjs";
import { basicConfig } from "../configuration.js";

describe("TournamentLobby-GET_TOURNAMENT_DATA", () => {
    let clientSocket, server, io;
    let tournamentId = TOURNAMENT_BASE_ID;

    before((done) => {
        mockDataUtil.connectToDB().then(()=>{
            server = new TournamentServer();
            server.initSingleServer().then(async (ioServer) => {
                io = ioServer;
                clientSocket = new Client(basicConfig.SERVER_URL, {
                    auth : {userName: 'Test02', password: "111111"}
                });
                try{
                    await mockDataUtil.deleteTournamentRecord();
                    await mockDataUtil.insertTournamentRecord();
                }catch(error){
                    console.log(error);
                }
                done();
            });
        });
    });

    after(() => {
        // mockDataUtil.deleteTournamentRecord();
        io.close();
        clientSocket.close();
    });

    it("Should get Tournament data with a valid tournament Id", (done) => {
        clientSocket.emit("tournamentLobbyEvent", {eventName: 'GetTournamentData', data: {
                tournamentId:tournamentId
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
        })
    });

    it("Should not get Tournament data - Invalid Tournament Id", (done) => {
        clientSocket.emit("tournamentLobbyEvent", {eventName: 'GetTournamentData', data: {
                tournamentId: 'fakeId'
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
    });

    // Once player connected to the socket, and hit "GetTournamentData" Event.
    // Data should be pushed to this channel.
    // it("Channel Message", (done) => {
    //     clientSocket.on('TournamentsLobby:'+tournamentId, (arg) => {
    //         assert.hasAllKeys(arg, TOURNAMENT_LOBBY_DATA_KEY)
    //         assert.equal(arg.tournamentName, "TROJAN 5000 GTD")
    //         done();
    //     });
    // }).timeout(5000);
});