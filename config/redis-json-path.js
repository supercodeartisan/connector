class RedisJsonPath {
  constructor(parentKey) {
    this.parentKey = parentKey;
  }

  getAllTournamentPath() {
    return '.';
  }

  getTournamentPath(tournamentId) {
    return `._${tournamentId}`;
  }

  getTournamentState(tournamentId) {
    return `._${tournamentId}.state`;
  }


  getCurrentBlindLevel(tournamentId) {
    return `._${tournamentId}.currentBlindLevel`;
  }

  getTotalEntryFees(tournamentId) {
    return `._${tournamentId}.totalEntryFees`;
  }

  getSinglePlayer(tournamentId, playerId) {
    return `._${tournamentId}.player_list._${playerId}`;
  }

  getIsReentryAllowed(tournamentId) {
    return `._${tournamentId}.isReentryAllowed`;
  }

  getIsLateRegistrationAllowed(tournamentId) {
    return `._${tournamentId}.lateRegistrationAllowed`;
  }

  getReentryCount(tournamentId, playerId) {
    return `._${tournamentId}.player_list._${playerId}.reentries`;
  }

  getTournamentReentryCount(tournamentId) {
    return `._${tournamentId}.numberOfReentry`;
  }

  getReEntryTime(tournamentId) {
    return `._${tournamentId}.reentryTime`;
  }

  getReEntryPrice(tournamentId) {
    return `._${tournamentId}.reentryPrice`;
  }

  getTournamentStartTime(tournamentId) {
    return `._${tournamentId}.tournamentStartTime`;
  }

  getPlayerList(tournamentId) {
    return `._${tournamentId}.player_list`;
  }

  maxPlayerPerTable(tournamentId) {
    return `._${tournamentId}.maxPlayers`;
  }

  tables(tournamentId) {
    return `._${tournamentId}.tables`;
  }

  getSingleTable(tournamentId, tableId) {
    return `._${tournamentId}.tables._${tableId}`;
  }

  tableSeat(tournamentId, tableId) {
    return `._${tournamentId}.tables._${tableId}.seats`;
  }

  tableStatus(tournamentId, tableId) {
    return `._${tournamentId}.tables._${tableId}.status`;
  }

  tablePlayers(tournamentId, tableId) {
    return `._${tournamentId}.tables._${tableId}.status`;
  }

  tableGameStatus(tournamentId, tableId) {
    return `._${tournamentId}.tables._${tableId}.gameStatus`;
  }

  leaderBoard(tournamentId) {
    return `._${tournamentId}.leaderBoard`;
  }

  singleTableStack(tournamentId, tableId) {
    return `._${tournamentId}.tablesStack._${tableId}`;
  }

  singlePlayersChip(tournamentId, playerId) {
    return `._${tournamentId}.playersChip._${playerId}`;
  }

  singlePlayersPayout(tournamentId, rankIndex) {
    return `._${tournamentId}.playersPayout._${rankIndex}`;
  }

  playersChip(tournamentId) {
    return `._${tournamentId}.playersChip`;
  }

  tableReshuffleStatus(tournamentId, tableId) {
    return `._${tournamentId}.tables._${tableId}.reShuffleStatus`;
  }

  singleTable(tournamentId, tableId) {
    return `._${tournamentId}.tables._${tableId}`;
  }

  isReadyForShuffling(tournamentId) {
    return `._${tournamentId}.isReadyForShuffling`;
  }

  isScheduleForShuffling(tournamentId) {
    return `._${tournamentId}.isScheduleForShuffling`;
  }

  blindRuleId(tournamentId) {
    return `._${tournamentId}.blindRuleId`;
  }

  singlePlayer(tournamentId, playerId) {
    return `._${tournamentId}.player_list._${playerId}`;
  }

  singlePlayerStatus(tournamentId, playerId) {
    return `._${tournamentId}.player_list._${playerId}.status`;
  }

  singlePlayerTable(tournamentId, playerId) {
    return `._${tournamentId}.player_list._${playerId}.tableId`;
  }
}

const redisJsonPath = new RedisJsonPath('tournaments');
export default redisJsonPath;
