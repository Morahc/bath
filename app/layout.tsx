import type { Metadata } from "next";
import { Italiana, Jost } from "next/font/google";

import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
});

const italiana = Italiana({
  variable: "--font-italiana",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Classic Luxury Bathrooms",
  description: "High Quality Luxury Bathrooms and Sanitary Wares",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${jost.variable} ${italiana.variable} relative antialiased`}>
        {children}
      </body>
    </html>
  );
}
