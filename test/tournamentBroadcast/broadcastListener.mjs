import {io as Client} from "socket.io-client";
import {assert, expect} from "chai";
import TournamentServer from "../../tournamentServer.js";
import mockDataUtil from "../tournamentLobby/data/service/prepareMockData.mjs";
import { basicConfig } from "../configuration.js";
import chalk from 'chalk';
const {red} = chalk;

describe("TournamentList", function() {
    this.timeout(300000);
    let clientSocket, server, io;

    before(function(done){
        server = new TournamentServer();
        server.initSingleServer().then(async (ioServer) => {
            io = ioServer;
            clientSocket = new Client(basicConfig.SERVER_URL, {
                auth : {}
            });
            setTimeout(()=>{done()}, 3000)
        });
    });

    after(() => {
        io.close();
        clientSocket.close();
    });



    it("Should listen broadcast event", (done) => {
        clientSocket.on('TournamentBroadcast', (data) => {
            console.log(data);
        })
    });
});