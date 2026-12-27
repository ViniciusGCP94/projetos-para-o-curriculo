import localFont from "next/font/local";
import Navbar from "@/components/Navbar";
import "./globals.css";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const metadata = {
  title: "Analisador de Projetos para Vagas",
  description:
    "Descubra quais projetos do seu portfólio têm maior aderência de stack para cada vaga.",
};

function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-slate-50 text-slate-900 antialiased`}
      >
        <Navbar />
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
      </body>
    </html>
  );
}

export { metadata };
export default RootLayout;