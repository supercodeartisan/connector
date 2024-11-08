import Redis from 'ioredis';
import chalk from 'chalk';
import configData from '../config/environment';
const {red, blue} = chalk;

// creating a client
const client = new Redis(configData.REDIS_CONFIG);

client.on('connect', () => {
    console.log(`Redis Connected at - ${configData.REDIS_CONFIG.host}:${configData.REDIS_CONFIG.port}`);
})

export const createConsumerGroup = async function(groupName, streamName){
    try {
        await client.xgroup('CREATE', streamName, groupName, '$', 'MKSTREAM');
        console.log(`Created Consumer Group ${groupName} on stream ${streamName}`);
    } catch (err) {
        console.log(red(`Tried to create a consumer-group named ${groupName} on stream ${streamName}`));
        console.log(red(err.message));
    }
}

export const readConsumerGroup = async function(groupName, streamName, consumerName) {
    try {
        console.log(blue(`Listening for new message! stream name : ${streamName} group name: ${groupName} consumer name : ${consumerName}`));
        let resp = await client.xreadgroup("BLOCK", 0, "GROUP", groupName, consumerName, "COUNT", 1, "STREAMS", streamName, ">");
        return resp;
    } catch (err) {
        console.log(red(`Tried to read message from stream ${streamName} As consumer ${consumerName} of consumer-group ${groupName}`));
        console.log(red(err.message));
    }
}

export const addToStream = async function(streamName, data) {
    try {
        await client.xadd(streamName, '*', 'data', JSON.stringify(data));
        console.log(`Added message to stream ${streamName}`);
    } catch (err) {
        console.log(red(`Tried to add message to stream ${streamName}`));
        console.log(red(err.message));
    }
}