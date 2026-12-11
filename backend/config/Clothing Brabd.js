import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;

export async function connectDB() {
    const mongoUri = process.env.MONGO_URI?.trim();

    if (mongoUri) {
        const conn = await mongoose.connect(mongoUri);
        console.log(`[ABIXO DB] Connected to MongoDB: ${conn.connection.host}`);
        return conn;
    }

    console.log('[ABIXO DB] MONGO_URI not set. Starting local MongoMemoryServer for development...');
    memoryServer = await MongoMemoryServer.create({
        instance: {
            dbName: 'abixo_fashion',
        },
    });

    const uri = memoryServer.getUri();
    const conn = await mongoose.connect(uri);
    console.log(`[ABIXO DB] Connected to in-memory MongoDB at ${uri}`);

    const shutdown = async () => {
        await mongoose.connection.close();
        if (memoryServer) {
            await memoryServer.stop();
        }
        process.exit(0);
    };

    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);

    return conn;
}
