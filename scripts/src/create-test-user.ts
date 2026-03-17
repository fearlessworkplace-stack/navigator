import { db, usersTable } from "@workspace/db";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function main() {
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, "test@test.com")).limit(1);
  if (existing.length === 0) {
    const hashed = await bcrypt.hash("test1234", 10);
    await db.insert(usersTable).values({ email: "test@test.com", password: hashed, name: "Test User", hasPaid: true });
    console.log("Test account created: test@test.com / test1234");
  } else {
    console.log("Test account already exists: test@test.com / test1234");
  }
  process.exit(0);
}

main().catch(console.error);
