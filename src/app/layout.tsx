import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tejas Shinde — Backend Engineer",
  description:
    "Backend engineer specializing in Spring Boot, Django, PostgreSQL and distributed systems. Open to full-time roles.",
  openGraph: {
    title: "Tejas Shinde — Backend Engineer",
    description:
      "Backend engineer specializing in Spring Boot, Django, PostgreSQL and distributed systems.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}