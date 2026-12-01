import { getDatabase } from "@/lib/mongodb";

interface GoogleUserRecord {
  _id: string;
  googleId: string;
  name: string | null;
  email: string;
  createdAt: Date;
  lastSignInAt: Date;
}

export async function saveGoogleUser(user: {
  googleId: string;
  name: string | null;
  email: string;
}): Promise<void> {
  const database = await getDatabase();
  const users = database.collection<GoogleUserRecord>("users");
  const signedInAt = new Date();

  await users.updateOne(
    { _id: user.googleId },
    {
      $set: {
        googleId: user.googleId,
        name: user.name,
        email: user.email,
        lastSignInAt: signedInAt,
      },
      $setOnInsert: { createdAt: signedInAt },
    },
    { upsert: true },
  );
}
