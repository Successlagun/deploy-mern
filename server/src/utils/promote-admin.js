import dotenv from "dotenv";
dotenv.config();

import { closeDB, connectDB, getCollection } from "../config/db.js";

async function promoteAdmin() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Usage: npm run make-admin -- user@example.com");
  }

  await connectDB();
  try {
    const result = await getCollection("users").updateOne(
      { email },
      { $set: { isAdmin: true, updatedAt: new Date() } }
    );
    if (result.matchedCount === 0) {
      throw new Error(`No account found for ${email}. Create the account before promoting it.`);
    }
    console.log(`Administrator access granted to ${email}. Log out and back in to refresh the account.`);
  } finally {
    await closeDB();
  }
}

promoteAdmin().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
