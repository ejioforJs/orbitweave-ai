import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "OrbitWeave AI",
  description:
    "An AI operating-design product that redesigns company rhythms, meetings, and team rituals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="pageGlow pageGlowOne" />
        <div className="pageGlow pageGlowTwo" />
        <div className="shell">
          <header className="siteHeader">
            <Link href="/" className="brand">
              <Image
                src="/orbitweave-logo.svg"
                alt="OrbitWeave logo"
                width={56}
                height={56}
                className="brandLogo"
                priority
              />
              <span className="brandWord">
                OrbitWeave
                <small>AI operating design for modern teams</small>
              </span>
            </Link>

            <nav className="siteNav" aria-label="Primary navigation">
              <Link href="/#capabilities">Capabilities</Link>
              <Link href="/demo">Demo</Link>
            </nav>

            <Link href="/demo" className="solidButton">
              Open Orbit Lab
            </Link>
          </header>

          {children}

          <footer className="siteFooter">
            <p>OrbitWeave helps teams redesign the week before the week redesigns the team.</p>
            <div>
              <Link href="/">Home</Link>
              <Link href="/demo">Demo</Link>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
