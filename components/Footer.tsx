import Image from "next/image";
import { PartnerLogos } from "./PartnerLogos";

export function Footer() {
  return (
    <footer className="bg-footer">
      <div className="mx-auto flex max-w-[1196px] flex-col items-center gap-6 px-5 py-10 lg:flex-row lg:justify-between lg:px-0 lg:py-[56px]">
        {/* Placeholder copy from Figma; final text (terms of use, privacy) to come. */}
        <div className="flex flex-col items-center gap-4 lg:max-w-[602px] lg:items-start">
          <p className="text-center text-[15px] leading-8 lg:text-start">פוטר הולך לכאן עם כל המידע הרלוונטי כולל תנאי שימוש ופרטיות</p>
          {/* The repository link points at the current repo until the Public Knowledge Workshop (Hasadna) repo exists. */}
          <p className="flex items-center gap-2 text-center text-[15px] leading-8 lg:text-start">
            <Image src="/images/hasadna-logo.png" alt="" width={28} height={28} unoptimized className="size-7" />
            <span>
              האתר פותח ע״י הסדנא לידע ציבורי ב
              <a href="https://github.com/joftaz/excellence-chart-generator" className="underline">
                קוד פתוח
              </a>
            </span>
          </p>
        </div>
        <PartnerLogos className="h-auto w-full max-w-[503px]" />
      </div>
    </footer>
  );
}
