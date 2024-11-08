export const tournamentLobby = {
    consumerGroupName: "CONNECTOR-TOURNAMENT-LOBBY",
    consumerName: "CONNECTOR",
    inStream: "tournament-lobby-event-response-stream",
    outStream: "tournament-lobby-event-stream",
};

export const tournamentList = {
    consumerGroupName: "CONNECTOR-TOURNAMENT-LIST",
    consumerName: "CONNECTOR",
    inStream: "tournament-list-event-response-stream",
    outStream: "tournament-list-event-stream",
};

export const buddyList = {
    consumerGroupName: "CONNECTOR-BUDDY",
    consumerName: "CONNECTOR",
    inStream: "buddy-event-response-stream",
    outStream: "buddy-event-stream",
};

export const tournamentBroadcast = {
    consumerGroupName: "CONNECTOR-BROADCAST-PROCESSOR",
    consumerName: "CONNECTOR",
    inStream: "processor-to-connector-job-scheduler-broadcast",
    outStream: "connector-to-processor-job-scheduler-broadcast",
};

export const tournamentTableManager = {
    consumerGroupName: "PROCESSOR-BROADCAST-TABLE-MANAGER",
    consumerName: "TABLE_MANAGER",
    inStream: "processor-to-table-manager",
    outStream: "table-manager-to-processor",
    connectorToTableManager:"connector-to-table-manager-game-event",
    commonConsumerGroupName: "TABLE-MANAGER-TO-CONNECTOR-COMMON",
    commonConsumerName: "GAME_COMMON_EVENTS_CONSUMER",
    commonStream: "table-manager-to-connector-common",
    gameEventConsumerGroupName: "TABLE-MANAGER-TO-CONNECTOR-GAME-EVENT",
    gameEventConsumerName: "GAME_EVENTS_CONSUMER",
    gameEventStream: "table-manager-to-connector-game-event",
};

export const cashgameCommonStreams = {
    inStream: 'cashgames-processor-to-connector-common-event',
    inResponseStream: 'cashgames-common-response-event',
    outStream: 'cashgames-connector-to-processor-common-event',
    consumerGroupName: 'cashgames-processor-to-connector-common-event-consumer-group-name',
    consumerName: 'cashgames-processor-to-connector-common-event-consumer-group-name'
}

