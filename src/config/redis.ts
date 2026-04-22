import { createClient, RedisClientType } from 'redis';
import colors from "colors"

let client: RedisClientType;

export const connectRedis = async () => {
    client = createClient({
        username: 'default',
        password: process.env.REDIS_PASSWORD,
        socket: {
            host: process.env.REDIS_HOST,
            port: Number(process.env.REDIS_PORT) ?? 6379
        }
    });

    client.on("error", (err: Error) => {
        console.error("Redis Client Error", err);
    });

    await client.connect();

    console.log(colors.red.bold(`Redis connected to host: ${process.env.REDIS_PASSWORD}:${process.env.REDIS_PORT}`));
};

export const getRedisClient = () => client;
