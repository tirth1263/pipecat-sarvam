import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pipecat + Sarvam Voice Agent",
  description:
    "A real-time voice assistant using Pipecat, Sarvam STT/TTS, and Nebius Token Factory.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
