import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MOTRA — your computer knows your rhythm",
  description:
    "A local signal on your Mac when a session feels unlike you. MOTRA is an experimental, local-first alert.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
