import { useMemo, useState } from 'react'

export const DEFAULT_PAGE_SIZE = 10

export function usePagination(items, { pageSize = DEFAULT_PAGE_SIZE, resetKey } = {}) {
  const [page, setPage] = useState(1)
  const [prevResetKey, setPrevResetKey] = useState(resetKey)

  const total = items?.length ?? 0
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey)
    setPage(1)
  } else if (page > totalPages) {
    setPage(totalPages)
  }

  const currentPage = Math.min(Math.max(1, page), totalPages)

  const pagedItems = useMemo(
    () =>
      (items ?? []).slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
      ),
    [items, currentPage, pageSize],
  )

  return {
    page: currentPage,
    setPage,
    totalPages,
    pageSize,
    total,
    pagedItems,
    rangeStart: total === 0 ? 0 : (currentPage - 1) * pageSize + 1,
    rangeEnd: Math.min(currentPage * pageSize, total),
  }
}

export default usePagination
