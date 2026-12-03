import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
  mongoClientConnection?: {
    client: MongoClient;
    promise: Promise<MongoClient>;
  };
};

export function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  const cachedConnection = globalForMongo.mongoClientConnection;
  if (cachedConnection) {
    return cachedConnection.promise;
  }

  const client = new MongoClient(uri, {
    maxPoolSize: 5,
    minPoolSize: 0,
  });
  client.on("topologyClosed", () => {
    if (globalForMongo.mongoClientConnection?.client === client) {
      globalForMongo.mongoClientConnection = undefined;
    }
  });

  const connection = {
    client,
    promise: client.connect().catch((error: unknown) => {
      if (globalForMongo.mongoClientConnection?.client === client) {
        globalForMongo.mongoClientConnection = undefined;
      }
      throw error;
    }),
  };
  globalForMongo.mongoClientConnection = connection;
  return connection.promise;
}

export async function getDatabase() {
  const client = await getMongoClient();
  return client.db(process.env.MONGODB_DB || "gupta_investment_zone");
}
