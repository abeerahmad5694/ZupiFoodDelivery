"use client";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/utils";

export function WhatsAppButton({ message, label = "Chat on WhatsApp", className = "" }: { message?: string; label?: string; className?: string }) {
  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-green-200 transition hover:brightness-105 active:scale-95 ${className}`}
    >
      <MessageCircle className="h-5 w-5" />
      {label}
    </a>
  );
}

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const onProduct = pathname?.startsWith("/product/");
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp"
      className={`fixed right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-green-300/50 transition hover:scale-105 active:scale-95 md:bottom-6 md:right-6 ${onProduct ? "bottom-44" : "bottom-24"}`}
    >
      <MessageCircle className="h-7 w-7" />
      <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-300 opacity-75"></span><span className="relative inline-flex h-4 w-4 rounded-full bg-green-500 border-2 border-white"></span></span>
    </a>
  );
}
