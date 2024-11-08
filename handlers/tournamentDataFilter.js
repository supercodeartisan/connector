import commonState from "../config/commonState.js";

class TournamentDataFilter {

    filter(data) {
        if (data) {
            data = this.preparePlayerRatio(data);
            data = this.prepareNextBlindLevel(data);
            data = this.prepareTableStackOverallData(data);
            data.uniqueEntries = data.player_list ? Object.keys(data.player_list).length : 0;
            data.reentriesCount = data.totalReentry;
            delete data.tables;
            delete data.playerAction;
            delete data.player_list;
            delete data.baseTableId;
            delete data.blindRuleId;
            delete data.payoutId;
            if (data.payoutStructure) {
                delete data.payoutStructure._id;
                delete data.payoutStructure.createdAt;
                delete data.payoutStructure.payoutStructureId;
            }
        }
        /*data.tournamentComingUpBreak = [
            {startTime: "15:30", endTime: "15:40"},
            {startTime: "16:30", endTime: "16:40"},
        ];*/
        return data;
    }


    prepareAndFilter(data, requesterPlayerId) {
        let dataToFilter = {...data};
        if (dataToFilter) {
            dataToFilter = this.preparePlayerData(dataToFilter, requesterPlayerId);
            dataToFilter = this.filter(dataToFilter);
        }
        /*data.tournamentComingUpBreak = [
            {startTime: "15:30", endTime: "15:40"},
            {startTime: "16:30", endTime: "16:40"},
        ];*/
        return dataToFilter;
    }

    preparePlayerData(data, playerId) {
        console.error("HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH")
        console.error(data&&data.player_list);
        if (data && data.player_list && data.player_list[`_${playerId}`]) {
            data.playerData = data.player_list[`_${playerId}`];
            data.isInRebuy = data.player_list[`_${playerId}`].isInRebuy;
            data.currentRebuy = data.player_list[`_${playerId}`].currentRebuy;
        }
        return data;
    }

    prepareNextBlindLevel(data) {
        let nextBlindLevel = {};
        if (data && data.currentBlindLevel && data.blindRule && data.blindRule.blindRuleArr) {
            if (data.blindRule.blindRuleArr.length - 1 > data.currentBlindLevel.levelIndex) {
                nextBlindLevel = data.blindRule.blindRuleArr[data.currentBlindLevel.levelIndex + 1];
            } else {
                nextBlindLevel = data.currentBlindLevel;
            }
        }
        data.nextBlindLevel = nextBlindLevel;
        return data;
    }

    prepareTableStackOverallData(data) {
        let minStack = 0;
        let maxStack = 0;
        let avgStack = 0;
        if (data && data.tablesStack && Object.keys(data.tablesStack).length > 0) {
            for (let tid of Object.keys(data.tablesStack)) {
                if (minStack === 0) {
                    minStack = data.tablesStack[tid].minStack;
                } else {
                    if (minStack > data.tablesStack[tid].minStack) {
                        minStack = data.tablesStack[tid].minStack;
                    }
                }
                if (maxStack === 0) {
                    maxStack = data.tablesStack[tid].maxStack;
                } else {
                    if (maxStack < data.tablesStack[tid].maxStack) {
                        maxStack = data.tablesStack[tid].maxStack;
                    }
                }
            }
        }
        avgStack = Math.round((minStack + maxStack) / 2);
        data.alltableStack = {
            minStack, maxStack, avgStack
        };
        return data;
    }


    preparePlayerRatio(data) {
        let inGamePlayers = 0;
        let registeredPlayers = 0;
        if (data && data.player_list && Object.keys(data.player_list).length > 0) {
            registeredPlayers = Object.keys(data.player_list).length;
            for (let pid of Object.keys(data.player_list)) {
                if (data.player_list[pid].status === commonState.playerGameState.active) {
                    inGamePlayers = inGamePlayers + 1;
                }
            }
        }
        data.playerRemainingRatio = {inGamePlayers, registeredPlayers};
        return data;
    }
}

let tournamentDataFilter = new TournamentDataFilter();
export default tournamentDataFilter;
