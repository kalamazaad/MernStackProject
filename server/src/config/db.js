import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI, or start an in-memory MongoDB
 * instance when USE_IN_MEMORY_DB=true for zero-setup local testing.
 */
export async function connectDB(uriOverride) {
  const useMemory = process.env.USE_IN_MEMORY_DB === 'true';

  if (useMemory && !uriOverride) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const rootCacheDir = path.resolve(__dirname, '../../../node_modules/.cache/mongodb-memory-server');
    const binaryOpts = fs.existsSync(rootCacheDir) ? { downloadDir: rootCacheDir } : undefined;
    memoryServer = await MongoMemoryServer.create(
      binaryOpts ? { binary: binaryOpts } : undefined
    );
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`Connected to in-memory MongoDB at ${memUri}`);
    return memUri;
  }

  const uri = uriOverride || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/botforge';
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log(`Connected to MongoDB at ${uri}`);
  return uri;
}

/**
 * Gracefully close the Mongoose connection and stop any in-memory server.
 */
export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
