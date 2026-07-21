import type { ReactNode } from "react";

export const metadata = {
  title: "eBalangay",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
