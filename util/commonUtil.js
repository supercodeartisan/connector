class CommonUtil {
    waitForSeconds(seconds) {
        return new Promise((resolve => {
            setTimeout(() => {
                resolve()
            }, seconds * 1000);
        }))
    };

    parseJSONFromSearchCommandResponse(response) {
        let count = 0;
        let result = [];
        if (response) {
            count = response[0];
            if (count > 0) {
                for (let i = 2; i < response.length; i = i + 2) {
                    let tempObj = {};
                    for (let j = 0; j < response[i].length; j = j + 2) {
                        tempObj[response[i][j]] = response[i][j + 1];
                    }
                    result.push(tempObj);
                }
            }
        }
        return result;
    }

    parseJSONFromAggregateCommandResponse(response) {
        let count = 0;
        let result = [];
        if (response) {
            count = response[0];
            if (count > 0) {
                for (let i = 1; i < response.length; i = i + 1) {
                    let tempObj = {};
                    for (let j = 0; j < response[i].length; j = j + 2) {
                        tempObj[response[i][j]] = response[i][j + 1];
                    }
                    result.push(tempObj);
                }
            }
        }
        return result;
    }

    getCurrentUTCTime() {
        //return parseInt((new Date().getTime())/1000);
        //GET time stamp so it will same universal
        return new Date().getTime();
    }

    tryParseJSONObject(jsonString) {
        try {
            const o = JSON.parse(jsonString);
            if (o && typeof o === "object") {
                return o;
            }
        }
        catch (e) { }

        return false;
    }
}

let commonUtil = new CommonUtil();
export default commonUtil;

