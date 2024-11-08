

import CashGameCommonEventHandler from "./cashgameCommonEventHandler.js";

class CashGameUserEventHandler {

    constructor(socket) {
        this.socket = socket;
        this.init();
    }
    
    init() {
        this.commonEventHandler = new CashGameCommonEventHandler(this.socket);

    }

    disconnect() {
        this.commonEventHandler.disconnect();
    }

    handleEvent = (socket) => {
        this.commonEventHandler.handleEvent(socket);

    };
}


export default CashGameUserEventHandler;
