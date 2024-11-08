import {io as Client} from "socket.io-client";
import {assert, expect} from "chai";
import TournamentServer from "../../tournamentServer.js";
import mockDataUtil from "../tournamentLobby/data/service/prepareMockData.mjs";
import { basicConfig } from "../configuration.js";
import chalk from 'chalk';
const {red} = chalk;

describe("TournamentList", function() {
    this.timeout(5000);
    let clientSocket, server, io;

    before(function(done){
        mockDataUtil.connectToDB().then(()=>{
            server = new TournamentServer();
            server.initSingleServer().then(async (ioServer) => {
                io = ioServer;
                clientSocket = new Client(basicConfig.SERVER_URL, {
                    auth : {userName: 'Test02', password: "111111"}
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



    it("GetAllTournaments", (done) => {
        clientSocket.emit("tournamentListEvent", {eventName: 'GetAllTournamentList', data: {}}, (arg) => {
            assert.isTrue(arg.success);
        });
        clientSocket.once("tournamentListResponseEvent", (arg) => {
            console.log(arg);
            console.log(arg.data.response);
            expect(arg).to.be.an('object');
            expect(arg).to.have.property('eventName');
            expect(arg).to.have.property('data');
            expect(arg.data).to.have.property('success');
            expect(arg.data.success).to.be.eql(true);
            done();
        })
    });
});