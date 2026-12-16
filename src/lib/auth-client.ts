"use client";

import { createAuthClient } from "better-auth/react";
import { env } from "./env";

/**
 * Better Auth client.
 * - baseURL points to the Express server (Better Auth is mounted there).
 * - credentials are included so session cookies flow cross-origin in dev.
 */
export const authClient = createAuthClient({
  baseURL: env.apiUrl,
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;
