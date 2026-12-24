import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  onClick?: () => void;
};

export function Logo({ className, onClick }: LogoProps) {
  return (
    <Link href="/" onClick={onClick} className={cn("flex items-center gap-3", className)}>
      <Image src="/icon-white.svg" alt="" width={24} height={24} />
      <span className="text-xl font-extrabold tracking-tight">DistroDB</span>
    </Link>
  );
}
