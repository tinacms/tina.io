'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { HiMagnifyingGlass } from 'react-icons/hi2';
import { fetchAlgoliaSearchResults } from 'utils/new-search';
import { ICON_BUTTON } from '@/component/styles/buttons';
import {
  BODY_MUTED,
  BODY_SMALL,
  EYEBROW,
  FIELD,
  HIGHLIGHT,
  INK,
  LINE,
  SUB_HEADING,
  SURFACE,
} from '@/component/styles/typography';
import { TextLink } from '@/component/ui/TextLink';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { searchResultHref } from './searchResultHref';
// Helper function for highlighting Algolia search hits
export const highlightText = (text: string) => {
  const regex = /<em>(.*?)<\/em>/g;
  const segments = [];
  let lastIndex = 0;

  let match: RegExpExecArray | null = regex.exec(text);
  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push(text.substring(lastIndex, match.index));
    }
    segments.push(
      <span key={match.index} className={HIGHLIGHT}>
        {match[1]}
      </span>,
    );
    lastIndex = regex.lastIndex;
    match = regex.exec(text);
  }
  if (lastIndex < text.length) {
    segments.push(text.substring(lastIndex));
  }
  return segments;
};

export const SearchResultsOverflowBody = ({
  results,
  query,
  numberOfResults,
  isLoading,
  onResultClick,
}: {
  results: any;
  query: string;
  numberOfResults: number;
  isLoading: boolean;
  onResultClick?: () => void;
}) => {
  return (
    <div className="py-2">
      {results?.blogs?.results.slice(0, 10).map((item: any) => (
        <div
          key={item.objectID}
          className={`py-3 px-4 border-b ${LINE.faint} group hover:surface-row-hover transition-colors`}
        >
          <Link href={searchResultHref(item)} onClick={onResultClick}>
            <h2 className={`${SUB_HEADING} break-words`}>
              {highlightText(item._highlightResult.title.value)}
            </h2>
            <p className={`${BODY_MUTED} line-clamp-2 break-words mt-1`}>
              {highlightText(item._highlightResult.excerpt?.value || '')}
            </p>
          </Link>
        </div>
      ))}
      <div>
        {numberOfResults > 0 ? (
          <div className={`px-4 pt-1 border-t ${LINE.faint}`}>
            <TextLink
              href={`/search?query=${encodeURIComponent(query)}`}
              onClick={onResultClick}
            >
              See all {numberOfResults} results
            </TextLink>
          </div>
        ) : (
          !isLoading && (
            <div className={`${BODY_SMALL} pt-8 px-4 text-center`}>
              No Llamas Found...
            </div>
          )
        )}
      </div>
    </div>
  );
};

export const SearchResultsOverflowTabs = ({
  query,
  onResultClick,
}: {
  query: string;
  onResultClick?: () => void;
}) => {
  const [algoliaSearchResults, setAlgoliaSearchResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      setAlgoliaSearchResults(null);
      if (query) {
        const results = await fetchAlgoliaSearchResults(query);
        setAlgoliaSearchResults(results);
      }
      setIsLoading(false);
    };

    fetchResults();
  }, [query]);

  const numberOfResults = algoliaSearchResults?.blogs?.count || 0;

  return (
    <div className="w-full">
      <div className={`border-b ${LINE.subtle}`}>
        <div className="flex justify-between items-center">
          <nav className="relative flex gap-16 px-6">
            <span className={`${EYEBROW} py-4`}>BLOGS ({numberOfResults})</span>
          </nav>
        </div>
      </div>
      {isLoading && (
        <div className={`${BODY_SMALL} pt-8 px-6 text-center`}>
          Mustering all the Llamas...
        </div>
      )}
      <div className="overflow-x-hidden">
        <SearchResultsOverflowBody
          results={algoliaSearchResults}
          numberOfResults={numberOfResults}
          query={query}
          isLoading={isLoading}
          onResultClick={onResultClick}
        />
      </div>
    </div>
  );
};

export const SearchModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      router.push(`/search?query=${encodeURIComponent(searchTerm)}`);
      onClose();
    }
    if (e.key === 'Escape') {
      onClose();
    }
  };

  const handleSearchClick = () => {
    if (searchTerm.trim()) {
      router.push(`/search?query=${encodeURIComponent(searchTerm)}`);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className={`${SURFACE.cardBordered} w-11/12 sm:w-3/4 md:w-2/3 lg:w-1/2 max-w-5xl rounded-2xl text-left p-0`}
      >
        <div className="flex flex-col h-full">
          {/* Search Input */}
          <div className={`relative px-10 py-6 border-b ${LINE.subtle}`}>
            <input
              ref={inputRef}
              type="text"
              className={`w-full py-3 px-6 rounded-full border ${SURFACE.field} shadow-md focus:outline-none focus:ring-2 focus:border-transparent ${FIELD}`}
              placeholder="Search blog posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              type="button"
              onClick={handleSearchClick}
              className={`${ICON_BUTTON} absolute right-10 top-1/2 -translate-y-1/2`}
              aria-label="Search"
            >
              <HiMagnifyingGlass />
            </button>
          </div>

          {/* Search Results */}
          <div className="flex-1 overflow-y-auto">
            {searchTerm.trim() ? (
              <SearchResultsOverflowTabs
                query={searchTerm}
                onResultClick={onClose}
              />
            ) : (
              <div className="p-12 text-center">
                <HiMagnifyingGlass
                  className={`mx-auto text-5xl mb-4 ${INK.decor}`}
                />
                <p className={BODY_MUTED}>Start typing to search...</p>
                <p className={`${BODY_MUTED} mt-2`}>
                  Search through blog posts
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export const SearchBar = ({ className = '' }: { className?: string }) => {
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const openModal = () => {
    setIsSearchModalOpen(true);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal();
    }
  };

  return (
    <>
      <div className={`relative ${className}`}>
        <input
          type="text"
          className={`w-full p-2 pl-6 rounded-full border ${SURFACE.fieldGlass} shadow-lg cursor-pointer ${FIELD}`}
          placeholder="Search"
          onClick={openModal}
          onKeyDown={handleInputKeyDown}
          readOnly
        />
        <button
          type="button"
          aria-label="Search"
          onClick={openModal}
          className={`${ICON_BUTTON} absolute right-1 top-1/2 -translate-y-1/2`}
        >
          <HiMagnifyingGlass />
        </button>
      </div>
      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
      />
    </>
  );
};
