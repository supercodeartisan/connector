// with { "type": "module" } in your package.json

import {io as Client} from "socket.io-client";
import {assert, expect} from "chai";
import TournamentServer from "../../tournamentServer.js";
import {USER_PROFILE_KEYS} from "./data/tournamentLobbyDataFormat.mjs";
import mockDataUtil from "./data/service/prepareMockData.mjs";
import { basicConfig } from "../configuration.js";

describe("TournamentLobby-GET_USER_PROFILE", () => {
    let clientSocket, server, io;
    let tournamentId = '123';

    before((done) => {
        mockDataUtil.connectToDB().then(()=>{
            server = new TournamentServer();
            server.initSingleServer().then(async (ioServer) => {
                io = ioServer;
                clientSocket = new Client(basicConfig.SERVER_URL, {
                    auth : {userName: 'Test02', password: "111111"}
                });
                await mockDataUtil.deleteMockUser();
                await mockDataUtil.insertMockUser();
                done();
            });
        });


    });

    after(() => {
        // mockDataUtil.deleteMockUser();
        io.close();
        clientSocket.close();
    });

    it("GetUserProfile", (done) => {
        clientSocket.emit("tournamentLobbyEvent", {eventName: 'GetUserProfile', data: {}}, (arg) => {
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


});