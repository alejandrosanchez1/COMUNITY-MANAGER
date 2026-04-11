import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppContext";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "SocialPulse — Community Manager",
  description: "Professional Social Media Community Manager Dashboard. Manage your content, schedule posts, analyze inspiration, and grow your brand.",
  keywords: "social media, community manager, content creator, instagram, tiktok, twitter, scheduling",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <AppProvider>
          <div className="app-layout">
            <Sidebar />
            <main className="main-content">
              {children}
            </main>
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
