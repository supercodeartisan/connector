export const tournamentListData = [{
    "tournamentName": "tournamentName",
    "tournamentType": "FreeRoll/Normal",
    "gameVariation": "NL Holdem",
    //Open To register/Running/Over
    "state": "Open To register/Running/Over",
    "chipsType": "Play", //No Real in this phase",
    "guaranteed": "Yes/No",
    "entryFees": 10,
    "houseFees": 2,
    "totalFees": 12,
    "startingChips": 5000,
    "actionTime": "Standard/Turbo/HyperTurbo",
    "minPlayersToStart": 10,
    "maxPlayersAllowed": 1000,
    "playersPerTable": 6,
    "registrationStartTime": "timestamp",
    "tournamentStartTime": "timestamp",
    "unRegisterCutOffTime": "600", //seondsBeforeTournamentStartTime
    "blindStructureId": "blindStructureId",
    "timeBank": "seconds",
    "freezeOut": "enable/disable",
    "additionalTimeBank": "123", //additionalTimeBankId
    "lateRegistrationAllowed": "yes/no",
    "lateRegistrationTime": "seconds",
    "reEntryAllowed": "yes/no",
    "reEntryChips": 5000,
    "noOfReEntry": 10,
    "lastReEntryTime": "seconds",
    "reEntryPrice": "realChips",
    "reEntryBaseFee": 10,
    "reEntryHouseFee": 2,
    "reEntryTotalFee": 12,
    "payoutType": "chips",
    "payoutId": "id",

    "userState": {"isAlreadyRegistered":true, status:"playing/game over/"},
    "currentBlindText": "Level 1 (10/20)",
    "registeredUsers": 100,
    "onlineUsers": 100
}]

export const singleTournamentData = {
    "tournamentName": "TROJAN 5000 GTD",
    "tournamentType": "FreeRoll/Normal",
    "gameVariation": "NL Holdem",
    //Open To register/Running/Over
    "state": "Open To register/Running/Over",
    "chipsType": "Play", //No Real in this phase",
    "guaranteed": "Yes/No",
    "entryFees": 10,
    "houseFees": 2,
    "totalFees": 12,
    "startingChips": 5000,
    "actionTime": "Standard/Turbo/HyperTurbo",
    "minPlayersToStart": 10,
    "maxPlayersAllowed": 1000,
    "playersPerTable": 6,
    "registrationStartTime": "timestamp",
    "tournamentStartTime": "timestamp",
    "unRegisterCutOffTime": "600", //seondsBeforeTournamentStartTime
    "blindStructureId": "blindStructureId",
    "timeBank": "seconds",
    "freezeOut": "enable/disable",
    "additionalTimeBank": "123", //additionalTimeBankId
    "lateRegistrationAllowed": "yes/no",
    "lateRegistrationTime": "seconds",
    "reEntryAllowed": "yes/no",
    "reEntryChips": 5000,
    "noOfReEntry": 10,
    "lastReEntryTime": "seconds",
    "reEntryPrice": "realChips",
    "reEntryBaseFee": 10,
    "reEntryHouseFee": 2,
    "reEntryTotalFee": 12,
    "payoutType": "chips",
    "payoutId": "id",

    "userState": {"isAlreadyRegistered":true, status:"playing/game over/"},
    "currentBlindText": "Level 1 (10/20)",
    "registeredUsers": 100,
    "onlineUsers": 100,

    "blind": {
        "current_sb": 25,
        "current_bb": 50,
        "current_ante": 0,
        "current_level": 1,
        "current_level_start": 0,
        "current_level_pause": 0,
        "current_level_end": 0,
        "next_sb": 30,
        "next_bb": 60,
        "next_ante": 0,
        "next_level": 2,
        "next_level_start": 0
    },
    "metric": {
        "hands": 0,
        "stack_max": 5555,
        "stack_min": 5555,
        "stack_avg": 5555
    },
    "prize_list":{
        1: {
            "rank": 1,
            "player_id": "",
            "player_name": "",
            "amount": 100
        },
        2: {
            "rank": 2,
            "player_id": "",
            "player_name": "",
            "amount": 100
        }
    },

    player_list : {
        "<playerID>": {
            "rank": 1,
            "re_entries": 0,
            "stack": 5555,
            "table_id": "0000",
            "player_id": "",
            "player_name": ""
        }
    },

    table_list : {
        "<tableId>": {
            "table_id": "0000",
            "players": 9,
            "min_stack": 5555,
            "max_stack": 5555
        }
    },
    // TODO blind levels format need to get from tournament db
    blindLevels : [  ],

    // TODO payout Structure format need to get from tournament db
    payoutStructure : [  ]
};

export const TABLE_DATA = {
    "success": true,
    "tableDetails": {
        "tableType": "TOURNAMENT",

        "roundId": "6240645b-1766-4f35-b6f0-928ed43c0d6c",
        "smallBlind": 1,
        "bigBlind": 2,
        "turnTime": 30,
        "extraTurnTime": 60,
        "isStraddleEnable": false,
        "state": "IDLE",
        "roundCount": 4,
        "roundName": null,
        "roundBets": [],
        "roundMaxBet": 0,
        "maxBetAllowed": 0,
        "pot": [
            12
        ],
        "boardCard": [
            [],
            []
        ],
        "dealerIndex": 3,
        "smallBlindIndex": 1,
        "bigBlindIndex": 2,
        "straddleIndex": -1,
        "currentMoveIndex": 1,
        "minRaiseAmount": 0,
        "maxRaiseAmount": 0,
        "totalPot": 12,
        "breakRuleId": "591d4d4c1e40b6e957a79153",
        "isOnBreak": true,
        "breakTimeRemaining": -1,
        "isBreakTimerStart": true,
        "breakEnds": 30535,
        "rebuyTimeRemaining": -1,
        "tournamentName": "",
        "isBreak": true,
        "isRebuy": true,
        "isAddon": true,
        "addonTimeRemaining": 49376,
        "isAutoRebuy": false,
        "isAutoAddOn": false,
        "isTimeBankUsed": false,
        "totalTimeBank": null,
        "timeBankLeft": null,
        "additionalTurnTime": 0,
        "remainingMoveTime": 0,

        "players": [
            {
                "tableId": "591bdff528564ebb12315ae9",
                "playerId": "d013fac7-b9ff-449e-b4f0-2c8dbb5294f6",
                "playerName": "Server1",
                "chips": 2000,
                "seatIndex": 1,
                "state": "PLAYING",
                "imageAvtar": "",
                "totalRoundBet": 0,
                "lastMove": null,
                "moves": [],
                "preCheck": -1,
                "sitoutNextBigBlind": false,
                "sitoutNextHand": false,
                "isTournamentSitout": false
            },
            {
                "tableId": "591bdff528564ebb12315ae9",
                "playerId": "af2a0ba6-96f8-4ef9-a162-ce72a5d02ba7",
                "playerName": "Server2",
                "chips": 2000,
                "seatIndex": 2,
                "state": "PLAYING",
                "imageAvtar": "",
                "totalRoundBet": 0,
                "lastMove": null,
                "moves": [],
                "preCheck": -1,
                "sitoutNextBigBlind": false,
                "sitoutNextHand": false,
                "isTournamentSitout": false
            },
            {

                "tableId": "591bdff528564ebb12315ae9",
                "playerId": "ef88e5f9-8b67-479b-8f66-c8b9fc3afa2b",
                "playerName": "Server3",
                "chips": 2000,
                "seatIndex": 3,
                "state": "PLAYING",
                "imageAvtar": "",
                "totalRoundBet": 0,
                "lastMove": null,
                "moves": [],
                "preCheck": -1,
                "sitoutNextBigBlind": false,
                "sitoutNextHand": false,
                "isTournamentSitout": false
            }
        ]
    },
    "roomConfig": {
        "nextBigBlind": 2,
        "nextSmallBlind": 1,
        "nextAnte": 3,
        "tournamentType": "NORMAL",
        "_id": "59292738847a8271199f6dcd",
        "tableId": "591bdff528564ebb12315ae9",
        "tableType": "TOURNAMENT",
        "smallBlind": 1,
        "bigBlind": 2,
        "isStraddleEnable": false,
        "turnTime": 30,
        "extraTurnTime": 60,
        "tableName": "table1_dup",
        "tableVariation": "Texas Hold’em",
        "isRealMoney": false,
        "minBuyIn": null,
        "maxBuyIn": null,
        "minPlayers": null,
        "maxPlayers": 9,
        "info": null
    },
    "tableId": "591bdff528564ebb12315ae9",
    "playerId": "af2a0ba6-96f8-4ef9-a162-ce72a5d02ba7",
    "playerName": "Server2",
    "cards": [],
    "bestHands": "",
    "lastMove": null,
    "isRunItTwice": false,
    "isJoinWaiting": false,
    "settings": {
        "muteGameSound": false,
        "dealerChat": true,
        "playerChat": true,
        "tableColor": 3,
        "cardColor": false,
        "isMuckHand": false
    },
    "antibanking": {
        "isAntiBanking": false,
        "amount": -1,
        "timeRemains": -1
    },
    "isJoinedOnce": true,
};

export const SUCCESS_RESPONSE = {success: true};
export const FAILURE_RESPONSE = {success: false, info: 'Mock'}
export const USER_PROFILE =  {playerId: "123", userName: "name", profileImage: "url", realChips: 123 }


