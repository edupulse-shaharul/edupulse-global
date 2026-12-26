import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EduPulse Global | Education, Career & Golam Rabbani Foundation",
  description: "BUET/BCS Prep, Free Religious & Literature Books, Live MCQ, Blood Bank & Golam Rabbani Foundation",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
