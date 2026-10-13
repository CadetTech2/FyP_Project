import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Batch-to-Field Traceability & Complaint Intelligence | VAN-VGreen",
  description:
    "QR-based agricultural batch tracking, centralized quality control, and AI-driven complaint intelligence platform for VAN-VGreen.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-500 selection:text-white`}
      >
        {children}
      </body>
    </html>
  );
}
