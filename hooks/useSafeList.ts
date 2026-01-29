import { useMemo } from 'react';

/**
 * Custom Hook to ensure lists are safe for rendering.
 * Filters out nulls, undefineds, and items that don't match the validator.
 * 
 * @param data - The raw array (can be any or null)
 * @param validator - A Type Guard function (item is T)
 * @returns A guaranteed array of T
 */
export function useSafeList<T>(
  data: any, 
  validator?: (item: any) => item is T
): T[] {
  return useMemo(() => {
    if (!data || !Array.isArray(data)) {
      return [];
    }

    // First pass: basic existence
    let safe = data.filter((item) => item !== null && item !== undefined);

    // Second pass: Type Guard
    if (validator) {
      safe = safe.filter(validator);
    }

    return safe as T[];
  }, [data, validator]);
}
