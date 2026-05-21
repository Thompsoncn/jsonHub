import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JSONHub",
  description: "Multi-tab JSON formatter & share tool",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
