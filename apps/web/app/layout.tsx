import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import { resolveLearnerShell } from "@/lib/auth/shell";
import { SignInScreen } from "@/components/sign-in-screen";
import { LearnerHeader } from "@/components/learner-header";

export const metadata: Metadata = {
  title: "Broadly Learning",
  description: "Turn learning resources into outcome-centered learning maps.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const shell = await resolveLearnerShell();

  return (
    <html lang="en" className={GeistSans.variable}>
      <body className="antialiased min-h-screen bg-background text-foreground">
        {shell.status === "authenticated" ? (
          <>
            <LearnerHeader email={shell.email} />
            {children}
          </>
        ) : (
          <SignInScreen />
        )}
      </body>
    </html>
  );
}
