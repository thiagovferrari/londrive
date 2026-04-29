import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LonDrive",
  description: "Your personal drive for images, PDFs and files",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">{children}</body>
    </html>
  );
}
