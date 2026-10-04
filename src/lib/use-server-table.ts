'use client';

import type { ColumnFiltersState, PaginationState, Updater } from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';

/**
 * State for server-side paginated/filtered tables: returns the state for DataTable and the params sent to the API.
 * `filterColumns` are the value-filter columns (sent as "A,B"), `searchColumn` is the search box (sent as `q`).
 */
export function useServerTable({
  searchColumn,
  filterColumns = [],
  pageSize = 10,
}: {
  searchColumn?: string;
  filterColumns?: string[];
  pageSize?: number;
}) {
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize });
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  const search = (columnFilters.find((filter) => filter.id === searchColumn)?.value as string) ?? '';

  // Wait for the user to finish typing before calling the API
  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timeout);
  }, [search]);

  // Changing filters/search returns to the first page (handled in the handler, no effect needed)
  const onColumnFiltersChange = (updater: Updater<ColumnFiltersState>) => {
    setColumnFilters(updater);
    setPagination((current) => (current.pageIndex === 0 ? current : { ...current, pageIndex: 0 }));
  };

  const params = useMemo(() => {
    const result: Record<string, string | number> = {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
    };

    if (debouncedSearch) result.q = debouncedSearch;

    for (const column of filterColumns) {
      const value = columnFilters.find((filter) => filter.id === column)?.value;
      if (Array.isArray(value) && value.length > 0) result[column] = value.join(',');
    }

    return result;
  }, [pagination, debouncedSearch, columnFilters, filterColumns]);

  return {
    params,
    tableState: { pagination, onPaginationChange: setPagination, columnFilters, onColumnFiltersChange },
  };
}
