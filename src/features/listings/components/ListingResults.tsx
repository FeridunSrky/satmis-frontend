import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { toApiError } from '@/shared/api/apiError';
import type { PageResponse } from '@/shared/api/types';
import { Button } from '@/shared/components/Button';
import { Pagination } from '@/shared/components/Pagination';
import { StateMessage } from '@/shared/components/StateMessage';

interface ListingResultsProps<TItem extends { id: number }> {
  query: UseQueryResult<PageResponse<TItem>>;
  /** One-based. */
  page: number;
  hrefForPage: (page: number) => string;
  renderCard: (item: TItem) => ReactNode;
  empty: ReactNode;
  errorTitle?: string;
}

/** Loading, error, empty and paginated grid states shared by every listing list. */
export function ListingResults<TItem extends { id: number }>({
  query,
  page,
  hrefForPage,
  renderCard,
  empty,
  errorTitle = 'İlanlar yüklenemedi',
}: ListingResultsProps<TItem>) {
  if (query.isPending) {
    return <ListingGridSkeleton />;
  }
  if (query.isError) {
    return (
      <StateMessage tone="error" title={errorTitle} description={toApiError(query.error).message}>
        <Button variant="secondary" onClick={() => void query.refetch()}>
          Tekrar dene
        </Button>
      </StateMessage>
    );
  }
  if (query.data.content.length === 0) {
    return empty;
  }
  return (
    <div
      aria-busy={query.isFetching}
      className="animate-fade-in transition-opacity duration-200 aria-busy:opacity-60"
    >
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {query.data.content.map((item) => (
          <li key={item.id} className="flex">
            {renderCard(item)}
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={query.data.totalPages} hrefForPage={hrefForPage} />
    </div>
  );
}

const SKELETON_CARD_COUNT = 6;

function ListingGridSkeleton() {
  return (
    <div>
      <output className="sr-only">İlanlar yükleniyor...</output>
      <ul aria-hidden="true" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
          <li
            key={index}
            className="animate-pulse overflow-hidden rounded-2xl bg-paper shadow-card"
          >
            <div className="aspect-[4/3] bg-surface" />
            <div className="space-y-3 p-4">
              <div className="h-6 w-1/2 rounded bg-surface" />
              <div className="h-4 w-full rounded bg-surface" />
              <div className="h-4 w-2/3 rounded bg-surface" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
