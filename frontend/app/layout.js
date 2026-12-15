import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { CartProvider } from "@/context/CartContext";

import "./globals.css";

export const metadata = {
  title: "ShopBD — Full-Stack E-Commerce",
  description: "Django REST Framework + Next.js e-commerce project by Utsho Roy (Ostad Final Project).",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
