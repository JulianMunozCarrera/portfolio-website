import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { me } from "@/config/portfolio";
import "./globals.css";

const archivo = localFont({
  src: "../fonts/archivo.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--archivo",
});

const description = "Computer science student in Ottawa building machine learning for music, medicine and football. Play the guitar strings, then play with the projects.";

export const metadata: Metadata = {
  metadataBase: new URL(me.url),
  title: `${me.name}, software and machine learning`,
  description,
  openGraph: { title: me.name, description, type: "website", url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#1a0710" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
