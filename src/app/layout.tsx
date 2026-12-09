import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Newsreader } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { prisma } from "@/lib/prisma";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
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
    default: "Trịnh Minh Phú | Giảng viên Khoa Toán - Tin, Trường Đại học Khoa học",
    template: "%s | Trịnh Minh Phú",
  },
  description:
    "Cổng thông tin học thuật cá nhân của giảng viên Trịnh Minh Phú (Khoa Toán - Tin, Trường Đại học Khoa học): Giảng dạy, kho tài liệu số và hệ thống nộp bài tập trực tuyến an toàn dành cho sinh viên.",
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
    siteName: "Trịnh Minh Phú | Cổng thông tin học thuật",
    title: "Trịnh Minh Phú | Giảng viên Công nghệ Thông tin",
    description:
      "Giới thiệu giảng viên, học phần giảng dạy, kho học liệu số và hệ thống thu bài tập trực tuyến dành cho sinh viên.",
    images: [
      {
        url: "/images/lecturer-portrait.jpg",
        width: 1080,
        height: 810,
        alt: "ThS. Trịnh Minh Phú, Giảng viên Khoa Toán - Tin",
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

  return (
    <html lang="vi" className={`${jakarta.variable} ${newsreader.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#F9FAF8] text-[#0D1B24] font-sans antialiased selection:bg-[#0F6E56] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ToastProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer profile={profile} />
        </ToastProvider>
      </body>
    </html>
  );
}
