"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Input } from "./ui/input";
import { Kbd, KbdGroup } from "./ui/kbd";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { usePlatform } from "@/hooks/use-platform";

const Search = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const platform = usePlatform();
  const router = useRouter();
  const pathname = usePathname();
  const urlQuery = useSearchParams().get("q") ?? "";
  const [value, setValue] = useState(urlQuery);
  const [seenQuery, setSeenQuery] = useState(urlQuery);
  const [submittedQuery, setSubmittedQuery] = useState(urlQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Follow outside changes to the URL ("Clear all", back button), but don't let
  // this input's own update coming back overwrite what has been typed since.
  if (urlQuery !== seenQuery) {
    setSeenQuery(urlQuery);
    if (urlQuery !== submittedQuery) {
      setSubmittedQuery(urlQuery);
      setValue(urlQuery);
    }
  }

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const updateUrl = (input: string) => {
    const q = input.trim();
    setSubmittedQuery(q);
    // Read at call time: a filter may have been toggled during the debounce.
    const params = new URLSearchParams(window.location.search);
    params.delete("show");
    if (q) {
      params.set("q", q);
    } else {
      params.delete("q");
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setValue(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => updateUrl(q), 300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    updateUrl(value);
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative">
      <HugeiconsIcon
        icon={Search01Icon}
        size="1rem"
        className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
      />
      <Input
        ref={inputRef}
        type="search"
        enterKeyHint="search"
        aria-label="Search distros"
        className="h-11 pr-4 pl-10 md:pr-20 md:text-sm [&::-webkit-search-cancel-button]:hidden"
        placeholder="Name, desktop or packages"
        value={value}
        onChange={handleChange}
      />
      <KbdGroup className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 md:flex">
        <Kbd>{platform === "mac" ? "⌘" : "Ctrl"}</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </form>
  );
};

export default Search;
