"use client";

import { useState } from "react";
import { ChevronsUpDown, Loader2, X } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";

export interface PickerOption {
  value: string;
  label: string;
  description?: string;
}

interface AsyncPickerProps {
  id?: string;
  value: string | null;
  selectedLabel?: string;
  placeholder: string;
  searchPlaceholder: string;
  onChange: (value: string | null, option?: PickerOption) => void;
  useOptions: (search: string) => { options: PickerOption[]; loading: boolean };
  clearable?: boolean;
}

export function AsyncPicker({
  id,
  value,
  selectedLabel,
  placeholder,
  searchPlaceholder,
  onChange,
  useOptions,
  clearable = true,
}: AsyncPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { options, loading } = useOptions(useDebouncedValue(search));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative">
        <PopoverTrigger
          id={id}
          className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-gray-300 bg-gray-50 px-3 text-left text-sm text-gray-900 transition-colors outline-none hover:border-gray-400 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/30 dark:border-gray-600 dark:bg-gray-700/40 dark:text-white dark:hover:border-gray-500"
        >
          <span className={cn("truncate", !value && "text-gray-400 dark:text-gray-500")}>
            {value ? (selectedLabel ?? value) : placeholder}
          </span>
          <ChevronsUpDown className={cn("size-4 shrink-0 text-gray-400", value && clearable && "mr-6")} />
        </PopoverTrigger>
        {value && clearable && (
          <button
            type="button"
            aria-label="Очистить"
            onClick={() => onChange(null)}
            className="absolute top-1/2 right-8 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
      <PopoverContent align="start" className="w-(--anchor-width) min-w-64 p-0">
        <Command shouldFilter={false}>
          <CommandInput value={search} onValueChange={setSearch} placeholder={searchPlaceholder} />
          <CommandList>
            {loading ? (
              <div className="flex items-center justify-center py-6 text-gray-400">
                <Loader2 className="size-4 animate-spin" />
              </div>
            ) : (
              <CommandEmpty>Ничего не найдено.</CommandEmpty>
            )}
            {!loading && (
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    data-checked={option.value === value}
                    onSelect={() => {
                      onChange(option.value, option);
                      setOpen(false);
                    }}
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate">{option.label}</span>
                      {option.description && (
                        <span className="truncate text-xs text-gray-500 dark:text-gray-400">{option.description}</span>
                      )}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
