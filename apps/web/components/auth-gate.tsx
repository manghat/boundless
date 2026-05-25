"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { signIn, signOut, useSession } from "@/lib/auth/client";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-24">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Broadly Learning</CardTitle>
            <CardDescription>Sign in with Google to build your outcome-centered Learning Map.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button
              onClick={() =>
                signIn.social({
                  provider: "google",
                  callbackURL: "/",
                })
              }
            >
              Sign in with Google
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  const email = (session.user as { email?: string }).email ?? "Signed in";

  return (
    <>
      <header className="border-border/40 flex items-center justify-between border-b px-6 py-3">
        <span className="text-sm font-medium">Broadly Learning</span>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-muted-foreground">{email}</span>
          <Button variant="outline" size="sm" onClick={() => signOut()}>
            Sign out
          </Button>
        </div>
      </header>
      {children}
    </>
  );
}
