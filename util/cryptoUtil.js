import crypto from "crypto";

class CryptoUtil {

    constructor() {
        this.algorithm = "aes-256-ctr";
            this.privateKey = "37LvDSm4XvjYOh9Y";
    }

    decrypt(password) {
        try {
            var decipher = crypto.createDecipher(this.algorithm, this.privateKey);
            var dec = decipher.update(password, "hex", "utf8");
            dec += decipher.final("utf8");
            return {success: true, result: dec};
        } catch (ex) {
            return {success: false, info: "Bad input"};
        }
    }

    encrypt(password) {
        try {
            var cipher = crypto.createCipher(this.algorithm, this.privateKey);
            var crypted = cipher.update(password, "utf8", "hex");
            crypted += cipher.final("hex");
            return {success: true, result: crypted};
        } catch (ex) {
            return {success: false, info: "Bad input"};
        }
    }

}

const cryptoUtil = new CryptoUtil();
export default cryptoUtil;
