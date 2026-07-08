import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Space_Mono } from "next/font/google";
import "./globals.css";
import { SocketProvider } from "@/context/SocketContext";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "NGIS Buzzer Arena - Next Generation Intelligent Systems 2026",
  description: "Live real-time workshop game buzzer and scoring arena built in Material Design editorial style for Google-level aesthetics.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NGIS Buzzer",
  },
};

export const viewport: Viewport = {
  themeColor: "#4285F4",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${spaceMono.variable} h-full`}>
      <body className="font-sans antialiased text-black bg-white min-h-full flex flex-col selection:bg-[#4285F4]/20 selection:text-[#4285F4]">
        <SocketProvider>{children}</SocketProvider>
      </body>
    </html>
  );
}
