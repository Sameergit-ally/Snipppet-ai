import "../styles/globals.css";

export const metadata = {
  title: "UI App",
  description: "Shadcn/Tailwind TypeScript UI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
