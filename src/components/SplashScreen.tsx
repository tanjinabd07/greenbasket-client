"use client";

import { useEffect, useState } from "react";
import BrandLoader from "@/components/BrandLoader";

// website প্রথমবার খোলার সময় দেখায়
export default function SplashScreen() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShow(false), 700);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white">
      <BrandLoader />
    </div>
  );
}
