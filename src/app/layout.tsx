import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dev Assessment - Abdul Hai",
  description: "Full-Stack Developer Technical Assessment - Task A & Task B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
