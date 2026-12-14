import { createAuthClient } from "better-auth/react";

const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8081";

const clientUrl = process.env.NEXT_PUBLIC_CLIENT_URL || "http://localhost:3000";

const dashboardUrl = `${clientUrl}/dashboard`;

export const authClient = createAuthClient({
  baseURL: serverUrl,
});

// Google OAuth
export const signInWithGoogle = async () => {
  return await authClient.signIn.social({
    provider: "google",
    callbackURL: dashboardUrl,
  });
};

// Email and Password Login
export const signInWithEmail = async (email: string, password: string) => {
  return await authClient.signIn.email({
    email,
    password,
    callbackURL: dashboardUrl,
  });
};

// Email and Password Signup
export const signUpWithEmail = async (
  name: string,
  email: string,
  password: string,
) => {
  return await authClient.signUp.email({
    name,
    email,
    password,
    callbackURL: dashboardUrl,
  });
};
