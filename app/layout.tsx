import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Keys on Third | Tour Scheduling Prototype",
  description: "Prospect portal with tour scheduling and Plaid identity verification",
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
