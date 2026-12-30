import dns from "node:dns";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// ISP-র DNS mongodb+srv resolve না করতে পারলে (querySrv ECONNREFUSED) এটা সমস্যা মেটায়
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db(process.env.MONGODB_DB || "greenbasket");

const ALLOWED_ROLES = ["manager", "user"];

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: false, // register-এর পর Login পেজে পাঠানো হবে
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        // শুধু manager/user গ্রহণ হবে, অন্য কিছু পাঠালে user
        before: async (user) => ({
          data: {
            ...user,
            role: ALLOWED_ROLES.includes(user.role) ? user.role : "user",
          },
        }),
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        expirationTime: "1h",
        // Express server-এ req.user-এ এই তথ্যগুলো পাওয়া যাবে
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }),
      },
    }),
  ],
});
