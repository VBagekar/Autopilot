import type { Metadata } from "next";
import { NavBar } from "@/components/NavBar";
import { Providers } from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "AutoPilot Kitchen",
  description: "AI-powered food operations platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Providers>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <header className="flex items-center justify-between h-14 border-b border-white/5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
                  <span className="text-white text-xs font-bold">AK</span>
                </div>
                <span className="font-semibold text-sm">AutoPilot Kitchen</span>
              </div>
              <NavBar />
            </header>
            <main className="py-6">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
