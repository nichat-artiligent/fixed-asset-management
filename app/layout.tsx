import type { Metadata } from "next";
import { Inter, Sarabun } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});

const sarabun = Sarabun({
    weight: ["300", "400", "500", "600", "700"],
    subsets: ["latin", "thai"],
    variable: "--font-sarabun",
});

export const metadata: Metadata = {
    title: "Fixed Asset Management System",
    description: "Simple Fixed Asset Management System for tracking physical assets",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="th">
            <body className={`${inter.variable} ${sarabun.variable} font-sans antialiased`}>
                {children}
                <Toaster position="top-right" richColors />
            </body>
        </html>
    );
}
