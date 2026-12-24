import Image from "next/image";
import type { DistroDetail } from "./types/types";
import { FAMILY_STYLES, type DistroFamily } from "@/lib/families";
import { cn } from "@/lib/utils";

type DistroLogoProps = {
  name: string;
  img: string | undefined;
  /** "contain" is for wide logos, which the square would crop. Set per distro in the CMS. */
  fit?: DistroDetail["imgFit"];
  family: DistroFamily;
  /** For a background in the family color, where the usual tile would disappear. */
  inverted?: boolean;
  className?: string;
};

/** Square logo tile, falling back to the first letter on the family color: many distros have no image yet. */
export function DistroLogo({ name, img, fit, family, inverted, className }: DistroLogoProps) {
  const sizes = inverted ? "128px" : "64px";

  return (
    <span
      aria-hidden
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center overflow-hidden text-lg font-bold",
        img && "bg-secondary",
        !img &&
          (inverted ? cn("bg-background", FAMILY_STYLES[family].text) : FAMILY_STYLES[family].tile),
        className
      )}
    >
      {img ? (
        <>
          {/* Blown up until only the corner shows, which fills the bars with the logo's own background. */}
          {fit === "contain" && (
            <Image
              src={img}
              alt=""
              fill
              sizes={sizes}
              className="origin-top-left scale-[16] object-cover object-left-top"
            />
          )}
          <Image
            src={img}
            alt=""
            fill
            sizes={sizes}
            className={fit === "contain" ? "object-contain" : "object-cover"}
          />
          {!inverted && (
            <span className={cn("absolute inset-x-0 bottom-0 h-1", FAMILY_STYLES[family].marker)} />
          )}
        </>
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </span>
  );
}
