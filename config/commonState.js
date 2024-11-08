const tableState = {
  active: "ACTIVE",
  inActive: "IN-ACTIVE"
};

const tableGameState = {
  removingInvalidPlayers: "REMOVING_INVALID_PLAYERS",
  waitingToStart: "WAITING_TO_START",
  stopped: "STOPPED",
  destroy: "DESTROY",
  running: "RUNNING",
};

const playerGameState = {
  active: "ACTIVE",
  eliminated: "ELIMINATED",
};

const commonState = {
  tableState: tableState,
  tableGameState: tableGameState,
  playerGameState: playerGameState,
};

export default commonState;
