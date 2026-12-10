import * as React from "react";
import { cn } from "@/lib/utils";
export function Button({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={cn("inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition active:scale-95 disabled:opacity-50", className)} {...props} />;
}
export function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <Button className="bg-brand-red text-white hover:bg-brand-darkred shadow-lg shadow-red-200" {...props} />;
}
export function GhostButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <Button className="bg-white text-brand-ink border border-gray-200 hover:bg-gray-50" {...props} />;
}
