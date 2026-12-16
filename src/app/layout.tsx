import type { Metadata } from "next";
import {
  Instrument_Serif,
  Newsreader,
  Azeret_Mono,
  JetBrains_Mono,
  Inter,
} from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { prisma } from "@/lib/prisma";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const vnSerif = Newsreader({
  subsets: ["vietnamese"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-vn-serif",
  display: "swap",
});

const azeretMono = Azeret_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-azeret-mono",
  display: "swap",
});

const vnMono = JetBrains_Mono({
  subsets: ["vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-vn-mono",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://phutnvn-1984.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TRINH MINH PHU | Giảng viên Khoa Toán - Tin, Trường Đại học Khoa học",
    template: "%s | TRINH MINH PHU",
  },
  description:
    "Cổng thông tin học thuật cá nhân của giảng viên Trịnh Minh Phú (Khoa Toán - Tin, Trường Đại học Khoa học) — Giảng dạy, kho tài liệu số và hệ thống nộp bài tập trực tuyến an toàn dành cho sinh viên.",
  keywords: [
    "Trịnh Minh Phú",
    "Giảng viên CNTT",
    "Khoa Toán - Tin",
    "Trường Đại học Khoa học",
    "Nộp bài tập trực tuyến",
    "Tài liệu học tập",
    "Lập trình Web",
    "Cơ sở dữ liệu",
  ],
  authors: [{ name: "ThS. Trịnh Minh Phú" }],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: "TRINH MINH PHU — Cổng thông tin học thuật",
    title: "TRINH MINH PHU | Giảng viên Công nghệ Thông tin",
    description:
      "Giới thiệu giảng viên, học phần giảng dạy, kho học liệu số và hệ thống thu bài tập trực tuyến dành cho sinh viên.",
    images: [
      {
        url: "/images/lecturer-portrait.jpg",
        width: 1024,
        height: 796,
        alt: "ThS. Trịnh Minh Phú — Giảng viên Khoa Toán - Tin",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let profile = null;
  try {
    profile = await prisma.lecturerProfile.findUnique({
      where: { id: "default" },
      select: {
        fullName: true,
        workplace: true,
        address: true,
        officeLocation: true,
        email: true,
        phone: true,
      },
    });
  } catch {
    profile = null;
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Trịnh Minh Phú",
    jobTitle: "Giảng viên",
    email: profile?.email || "phutm@tnus.edu.vn",
    telephone: profile?.phone || "0975090666",
    url: SITE_URL,
    image: `${SITE_URL}/images/lecturer-portrait.jpg`,
    affiliation: {
      "@type": "EducationalOrganization",
      name: profile?.workplace || "Khoa Toán - Tin, Trường Đại học Khoa học",
    },
  };

  const fontVars = [
    instrumentSerif.variable,
    vnSerif.variable,
    azeretMono.variable,
    vnMono.variable,
    inter.variable,
  ].join(" ");

  return (
    <html lang="vi" className={fontVars}>
      <body className="min-h-screen flex flex-col bg-[#E7E3DA] text-[#1A1917] selection:bg-[#1A1917] selection:text-[#E7E3DA]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#1A1917] focus:text-[#E7E3DA] editorial-label"
        >
          Chuyển đến nội dung chính
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ToastProvider>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer profile={profile} />
        </ToastProvider>
      </body>
    </html>
  );
}
