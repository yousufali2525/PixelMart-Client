"use client";

import { createAuthClient } from "better-auth/react";
import { env } from "./env";

export const authClient = createAuthClient({
  baseURL: env.betterAuthUrl,
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;