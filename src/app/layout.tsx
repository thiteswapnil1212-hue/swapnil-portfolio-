import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./fonts.css";
import "./globals.css";
import Nav from "@/components/Nav";
import ScrollRig from "@/components/ScrollRig";
import Stage from "@/three/StageMount";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });



export const viewport: Viewport = {
  themeColor: "#0b0c0a",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://swapnil-portfolio-silk.vercel.app"),
  alternates: {
    canonical: "https://swapnil-portfolio-silk.vercel.app",
  },
  title: "Swapnil Thite — Premium Websites & AI Products",
  description:
    "Swapnil Thite builds AI products and premium websites: ANVIX, SkillGrid and Mauli Interior. AI & DS student in Pune, open to internships and freelance work.",
  openGraph: {
    title: "Swapnil Thite — Premium Websites & AI Products",
    description:
      "AI & DS student in Pune building ANVIX, SkillGrid and Mauli Interior. Open to remote part-time internships and freelance projects.",
    type: "website",
    url: "https://swapnil-portfolio-silk.vercel.app",
    images: [{ url: "/swapnil-aws.jpg", alt: "Swapnil Thite at an AWS builder event" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Swapnil Thite — Premium Websites & AI Products",
    description:
      "AI & DS student in Pune building ANVIX, SkillGrid and Mauli Interior. Open to remote part-time internships and freelance projects.",
    images: ["/swapnil-aws.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Stage />
        <ScrollRig />
        <Nav />
        <main className="relative z-10">{children}</main>
      </body>
    </html>
  );
}
