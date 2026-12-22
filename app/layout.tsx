import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LEVENTOR-MD | Pairing Center",
  description: "Connect and manage your own LEVENTOR-MD WhatsApp bot.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
