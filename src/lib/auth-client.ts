
import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        phone: {
          type: "string",
          required: false,
          input: false,
        },
        role: {
          type: "string",
          required: false,
          input: false,
        },
        sellerStatus: {
          type: "string",
          required: false,
          input: false,
        },
        isBlocked: {
          type: "boolean",
          required: false,
          input: false,
        },
      },
    }),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
