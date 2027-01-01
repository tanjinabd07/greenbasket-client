import SplashScreen from "@/components/SplashScreen";
import type { Metadata } from "next";
import "./globals.css";

import Navbar from "@/components/Navbar";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "react-hot-toast";
import Footer from "@/components/Footer";
import AiAssistant from "@/components/AiAssistant";

export const metadata: Metadata = {
  title: "GreenBasket | Fresh Groceries Delivered",
  description: "Shop fresh groceries online with GreenBasket.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white antialiased">
        <SplashScreen />
        <AuthProvider>
          <Toaster position="top-right" />
          <Navbar />
          {children}
          <Footer />
          <AiAssistant />
        </AuthProvider>
      </body>
    </html>
  );
}
