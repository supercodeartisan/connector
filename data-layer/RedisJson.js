import {ReJSON} from "redis-modules-sdk";
import chalk from "chalk";

const {red, blue, green} = chalk;
import environment from "../config/environment.js";

class RedisJson {
    constructor(parentKey) {
        this.parentKey = parentKey;
        this.REDIS_CONFIG = environment.REDIS_CONFIG;
    }

    async initRedis() {
        try {
            this.client = new ReJSON(this.REDIS_CONFIG);
            await this.client.connect();
            console.log("New ReJSON client created!");
        } catch (err) {
            console.error(red(err));
            throw err;
        }
    }

    async initializeParentKey() {
        const check = await this.client.type(this.parentKey, ".");
        console.log(`Parent key ${this.parentKey} type in redis - ${check}`);
        if (check !== "object") await this.client.set(this.parentKey, ".", "{}");
    }

    async setData(path, data) {
        return await this.client.set(this.parentKey, path, JSON.stringify(data));
    }

    async getData(path) {
        return await this.client.get(this.parentKey, path);
    }

    async checkData(path) {
        return await this.client.type(this.parentKey, path);
    }
}

export default RedisJson;
/*
let r = new RedisJson("tr");
r.initRedis();
setTimeout(()=>{
    r.setData(".", {a: 1})
}, 2000)
setTimeout(()=>{
    (r.getData(".").then((f)=>{
        console.log(f);
    }))
}, 3000)
*/
