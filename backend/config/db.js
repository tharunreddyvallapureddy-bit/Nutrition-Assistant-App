const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  const useMemory = process.env.USE_MEMORY_DB === 'true';
  let uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nutrition_assistant';

  if (useMemory) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('Using in-memory MongoDB instance');
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
