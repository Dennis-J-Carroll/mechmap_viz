'use client';

import { useCallback, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { useTransformerStore } from '@/lib/store';

export function SearchBar() {
  const { filterQuery, setFilterQuery, clearFilters } = useTransformerStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFilterQuery(value), 150);
  }, [setFilterQuery]);

  const handleClear = useCallback(() => {
    clearFilters();
    const input = document.getElementById('mechmap-search') as HTMLInputElement;
    if (input) { input.value = ''; input.focus(); }
  }, [clearFilters]);

  return (
    <div className="relative flex items-center flex-1 min-w-0 xl:flex-none xl:w-48 2xl:w-56">
      <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" aria-hidden="true" />
      <input
        id="mechmap-search"
        type="text"
        defaultValue={filterQuery}
        onChange={handleChange}
        placeholder="Search..."
        aria-label="Search annotations"
        autoComplete="off"
        className="h-10 xl:h-8 w-full pl-8 pr-8 text-sm xl:text-xs bg-slate-800/70 border border-[rgba(0,188,212,0.25)] rounded-md text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#00bcd4] focus:ring-1 focus:ring-[#00bcd4] transition-colors"
      />
      {filterQuery && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-1.5 flex items-center justify-center h-7 w-7 xl:h-5 xl:w-5 rounded text-slate-300 hover:text-slate-100"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
