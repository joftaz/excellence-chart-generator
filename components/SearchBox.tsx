import Image from "next/image";

// Visual only in phase 2; autocomplete arrives in phase 3.
export function SearchBox() {
  return (
    <form
      role="search"
      className="flex h-[60px] w-full items-center gap-[15px] rounded-[61px] border-2 border-royal bg-white py-2.5 pe-[8px] ps-[15px] lg:w-[430px]"
    >
      <Image src="/images/search.svg" alt="" width={20} height={20} unoptimized aria-hidden />
      <input
        type="search"
        name="authority"
        aria-label="חיפוש רשות מקומית"
        placeholder="חיפוש רשות מקומית"
        className="min-w-0 flex-1 bg-transparent font-display text-[24px] font-normal text-slate outline-none placeholder:text-slate"
      />
    </form>
  );
}
