import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SmallClaim.Kit — File Your Small Claims Case Without a Lawyer",
  description: "Free claim analysis + professional filing documents for all 50 states. Save $500+ in attorney fees. Know your rights, deadlines, and exact filing steps.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
