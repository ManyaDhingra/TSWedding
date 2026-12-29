/* eslint-disable @next/next/no-page-custom-font -- Keep fonts externally hosted without a build-time download. */
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/app/globals.css";
import { MotionProvider } from "@/components/motion-provider";

export const metadata: Metadata = {
  title: "Tanya & Shubham's Wedding | TSgetsreal",
  description:
    "With the grace of Almighty and blessings of our elders, join Tanya and Shubham for their royal Indian wedding, 15–16 February 2027 at The Sapphire Grand, Meerut.",
  applicationName: "Tanya & Shubham Wedding",
  openGraph: {
    title: "Tanya & Shubham's Wedding | TSgetsreal",
    description: "Join us for our royal wedding celebration, 15–16 February 2027.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Lato:wght@300;400;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-navy font-sans text-cream antialiased selection:bg-gold selection:text-navy">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
