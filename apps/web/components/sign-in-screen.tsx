import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SignInButton } from "@/components/auth-controls";

/**
 * Server-rendered sign-in surface shown to unauthenticated visitors. The shell
 * decides to render this without first flashing a full-page client session
 * spinner; only the sign-in button itself is a client island.
 */
export function SignInScreen() {
  return (
    <main
      data-testid="sign-in-screen"
      className="flex min-h-screen flex-col items-center justify-center px-4 py-24"
    >
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Broadly Learning</CardTitle>
          <CardDescription>
            Sign in with Google to build your outcome-centered Learning Map.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <SignInButton />
        </CardContent>
      </Card>
    </main>
  );
}
