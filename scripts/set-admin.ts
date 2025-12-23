import { createClerkClient } from "@clerk/backend";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const secretKey = process.env.CLERK_SECRET_KEY;

if (!secretKey) {
  throw new Error("Missing CLERK_SECRET_KEY in .env.local");
}

const clerkClient = createClerkClient({ secretKey });

const setAdminRole = async (userId: string) => {
  try {
    await clerkClient.users.updateUserMetadata(userId, {
      publicMetadata: {
        role: "super_admin",
      },
    });

    console.log(`✅ Success! User ${userId} is now a super_admin.`);
    console.log(
      "You may need to sign out and sign back in for the token to update."
    );
  } catch (error) {
    console.error("❌ Error updating user:", error);
  }
};

const userId = process.argv[2];

if (!userId) {
  console.error("Please provide a User ID. Example:");
  console.error("npx tsx scripts/set-admin.ts user_2xyz...");
  process.exit(1);
}

setAdminRole(userId);
