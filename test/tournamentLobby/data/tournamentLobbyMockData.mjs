import  MongoClient from 'mongodb';

const singleTournamentData = {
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
export const USER_PROFILE_ID = MongoClient.ObjectID("60b8c572abdd1a23a4c9ac4a")
export const USER_PROFILE = // collection: users
    {
        "_id" : MongoClient.ObjectID("60b8c572abdd1a23a4c9ac4a"),
        "password" : "13162dfa73b0",
        "firstName" : "XYZ",
        "lastName" : "XYZ",
        "gender" : "",
        "dateOfBirth" : "2001-01-01",
        "emailId" : "nishank+1@playmoogley.com",
        "mobileNumber" : "",
        "userName" : "Test02",
        "isOrganic" : false,
        "ipV4Address" : "",
        "ipV6Address" : "",
        "profileImage" : "6",
        "deviceType" : "",
        "loginMode" : "",
        "googleObject" : "",
        "facebookObject" : "",
        "isParent" : "",
        "isParentUserName" : "",
        "parentType" : "",
        "playerId" : "fd7d7360-b3fc-4884-9e7c-8ed7f25fa2a3",
        "createdAt" : 1622721906732,
        "address" : {
            "pincode" : "",
            "city" : "",
            "state" : "",
            "address2" : "",
            "address1" : ""
        },
        "statistics" : {
            "bestHand" : "",
            "handsPlayedRM" : 4454,
            "handsPlayedPM" : 0,
            "handsWonRM" : 2226,
            "handsWonPM" : 0,
            "handsLost" : 2227,
            "megaPoints" : 0.004,
            "megaPointLevel" : 1,
            "countPointsToChips" : 0,
            "countPointsForBonus" : 0.004
        },
        "prefrences" : {
            "tableLayout" : "",
            "autoBuyIn" : "",
            "autoBuyInAmountInPercent" : "",
            "cardColor" : false
        },
        "settings" : {
            "seatPrefrence" : 1,
            "seatPrefrenceTwo" : 1,
            "seatPrefrenceSix" : 1,
            "muteGameSound" : false,
            "dealerChat" : true,
            "playerChat" : true,
            "runItTwice" : false,
            "avatarId" : 1,
            "tableColor" : 3
        },
        "buildAccess" : {
            "androidApp" : true,
            "iosApp" : true,
            "mac" : true,
            "browser" : true,
            "windows" : true,
            "website" : true
        },
        "isEmailVerified" : true,
        "isMobileNumberVerified" : true,
        "isNewUser" : false,
        "isBlocked" : false,
        "status" : "Active",
        "isMuckHand" : false,
        "dailyBonusCollectionTime" : 1622721906732,
        "previousBonusCollectedTime" : 0,
        "panNumber" : "",
        "lastLogin" : 1622738634734,
        "profilelastUpdated" : "",
        "freeChips" : 5000,
        "realChips" : 1000,
        "instantBonusAmount" : 0,
        "claimedInstantBonus" : 0,
        "passwordResetToken" : "",
        "isResetPasswordTokenExpire" : "",
        "emailVerificationToken" : "49AF2gXjcW",
        "isEmailVerificationTokenExpire" : true,
        "loyalityRakeLevel" : 0,
        "isBot" : false,
        "panNumberVerified" : false,
        "panNumberVerifiedFailed" : false,
        "panNumberNameVerifiedFailed" : false,
        "panNumberNameSelfVerified" : false,
        "offers" : [
            false,
            false
        ],
        "tournaments" : [
            false,
            false
        ],
        "letter" : [
            false,
            false
        ],
        "anouncement" : [
            false,
            false
        ],
        "chipsManagement" : {
            "deposit" : 50000,
            "withdrawl" : 0,
            "withdrawlPercent" : 5,
            "withdrawlCount" : 0,
            "withdrawlDate" : 1622721906731
        },
        "rakeBack" : 0
    }

export const TOURNAMENT_BASE_ID = MongoClient.ObjectId("60bf7a072d186a14dec3b489");
export const TOURNAMENT_COMMON_DATA = {
    "_id" : TOURNAMENT_BASE_ID,
    "addonBlindLevel" : [ ],
    "rebuyPrice" : {
        "chips" : true,
        "rebuyChips" : 100,
        "rebuyHouseFees" : 50
    },
    "reentryPrice" : {
        "chips" : true,
        "reentryChips" : 70,
        "reentryHouseChips" : 0
    },
    "tournamentName" : "TROJAN 5000 GTD",
    "gameVariation" : "NLH",
    "tournamentType" : "freeRoll",
    "isRealMoney" : true,
    "isGtdEnabled" : true,
    "guaranteedValue" : 5000,
    "noOfChipsAtGameStart" : 50,
    "turnTime" : "30",
    "minPlayersForTournament" : 10,
    "maxPlayersForTournament" : 1000,
    "maxPlayers" : 2,
    "registrationBeforeStarttime" : "2021-06-11 22:30",
    "regCuttOffTime" : 5,
    "tournamentStartTime" : "2021-06-12 10:00",
    "blindRuleId" : "60c273025080e624e54fdade",
    "freezeout" : "true",
    "extraTimeAllowed" : 30,
    "isAddonTimeEnabled" : false,
    "lateRegistrationAllowed" : true,
    "lateRegistrationTime" : 2,
    "isRebuyAllowed" : true,
    "rebuyCondition" : 0,
    "rebuyChips" : 100,
    "numberOfRebuy" : 2,
    "rebuyTime" : 4,
    "totalRebuyChips" : 150,
    "isReentryAllowed" : true,
    "reentryChips" : 65,
    "numberOfReentry" : 5,
    "reentryTime" : 5,
    "totalReentryChips" : 70,
    "isAddonEnabled" : true,
    "numberOfAddon" : 2,
    "addonChips" : 50,
    "addonChipsGifted" : 50,
    "additionalTimeBankData" : {
        "0" : 3,
        "1" : 2
    },
    "payoutType" : "chip",
    "payoutId" : "60ae28f55080e624e54fdadc",
    "state" : "UPCOMING",
    "createdAt" : 1623416331943,
    "tournamentId" : "kj5bZe"
}

export const REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID = MongoClient.ObjectId("60b906f0efa619b70abc3286");
export const REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD = {
    ...TOURNAMENT_COMMON_DATA, "_id" : REGISTRATION_OPEN_PAID_TOURNAMENT_RECORD_ID,
    "tournamentType" : "normal",
    "totalEntryFees":100,
    "state": "Open To Register",
    "player_list": {}
}

export const REGISTRATION_OPEN_TOURNAMENT_RECORD_ID = MongoClient.ObjectId("60bda3ddaa6e3b2c7d9837dc");
export const REGISTRATION_OPEN_TOURNAMENT_RECORD = {
    ...TOURNAMENT_COMMON_DATA, "_id" : REGISTRATION_OPEN_TOURNAMENT_RECORD_ID,
    "state": "Open To Register",
    "totalEntryFees":0,
    "player_list": {}
}

export const NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID = MongoClient.ObjectId("60bf7e832d186a14dec3b49b");
export const NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD = {
    ...TOURNAMENT_COMMON_DATA, "_id" : NOT_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID,
    "state":'RUNNING',
    "totalEntryFees":0,
    "player_list": {}
}

export const RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID = MongoClient.ObjectId("60babef84880483f3364a4ed");
export const RE_ENTRY_OPEN_TOURNAMENT_RECORD = {
    ...TOURNAMENT_COMMON_DATA, "_id" : RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID,
    "state":'RUNNING',
    "reentryPrice" : {
        "chips" : true,
        "reentryChips" : 100,
        "reentryHouseChips" : 0
    },
    "numberOfReentry" : 1,
    "tournamentStartTime" : new Date().toString(),
    "reentryTime" : "10",
    "player_list": {
        "_60b8c572abdd1a23a4c9ac4a": {
            "userId": "60b8c572abdd1a23a4c9ac4a",
            "firstName": "XYZ",
            "lastName": "XYZ",
            "reentries": 0
        }
    }
}


export const IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID = MongoClient.ObjectId("60babef84880483f3364a4ec");
export const IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD = {
    ...TOURNAMENT_COMMON_DATA, "_id" : IN_VALID_RE_ENTRY_OPEN_TOURNAMENT_RECORD_ID,
    "state":'RUNNING',
    "reentryPrice" : {
        "chips" : true,
        "reentryChips" : 100,
        "reentryHouseChips" : 0
    },
    "isReentryAllowed": false,
    "numberOfReentry" : 0, 
    "tournamentStartTime" : "2021-06-12 10:00",
    "reentryTime" : "1",
}

export const LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID = MongoClient.ObjectId("60b906e1efa619b70abc3182");
export const LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD = {
    ...TOURNAMENT_COMMON_DATA,  "_id" : LATE_REGISTRATION_PAID_OPEN_TOURNAMENT_RECORD_ID,
    "state":'Open To Late Register',
    "tournamentType" : "normal", "totalEntryFees":100, "player_list": {}
}

export const LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID = MongoClient.ObjectId("60bda9e6aa6e3b2c7d9837eb");
export const LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD = {
    ...TOURNAMENT_COMMON_DATA,  "_id" : LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID,
    "state":'Open To Late Register', "totalEntryFees": 0, "player_list": {}
}
export const NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID = MongoClient.ObjectId("60bda375aa6e3b2c7d9837d9");
export const NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD = {
    ...TOURNAMENT_COMMON_DATA,"_id" : NOT_LATE_REGISTRATION_OPEN_TOURNAMENT_RECORD_ID,
    "state":'RUNNING',
    "totalEntryFees":0,
    "player_list": {}
}