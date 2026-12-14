import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Intro from "@/components/Intro";
import ScrollRig from "@/components/ScrollRig";
import Stage from "@/three/StageMount";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "Swapnil Thite — AI Products & Premium Websites",
  description:
    "Swapnil Thite builds AI products and premium websites: ANVIX, SkillGrid and Mauli Interior. AI & DS student in Pune, open to internships and freelance work.",
  openGraph: {
    title: "Swapnil Thite — AI Products & Premium Websites",
    description: "Black + liquid chrome portfolio. Real products, real links.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link
          href="https://api.fontshare.com/v2/css?f[]=clash-display@500,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Stage />
        <ScrollRig />
        <Nav />
        <Intro />
        <main className="relative z-10">{children}</main>
      </body>
    </html>
  );
}
