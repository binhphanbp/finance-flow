'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BLOG_CATEGORIES, type BlogPost, type PostCategory } from '@/data/posts';
import { PostCard } from '@/components/shared/post-card';
import { cn } from '@/lib/utils';

const POSTS_PER_PAGE = 6;

export function BlogExplorer({ posts }: { posts: BlogPost[] }) {
  const [activeCategory, setActiveCategory] = useState<'All' | PostCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeCategory !== 'All' && post.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.author.name.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q)
      );
    });
  }, [posts, activeCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedPosts = filteredPosts.slice(
    (safePage - 1) * POSTS_PER_PAGE,
    safePage * POSTS_PER_PAGE
  );

  const handleCategoryChange = (cat: 'All' | PostCategory) => {
    setActiveCategory(cat);
    setPage(1);
  };

  return (
    <section className="py-20 md:py-28">
      <div className="ff-container">
        {/* Heading + Search + Category Filter Pills */}
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <h2 className="ff-h2 text-white">Latest Posts</h2>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:w-auto lg:justify-end">
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input
                type="text"
                role="searchbox"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search articles..."
                aria-label="Search blog articles"
                className="h-11 w-full rounded-full border border-white/12 bg-surface pr-9 pl-10 text-sm text-white placeholder:text-ink-subtle outline-none transition-colors focus:border-brand"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPage(1);
                  }}
                  aria-label="Clear article search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-ink-subtle hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <div
              role="tablist"
              aria-label="Filter articles by category"
              className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:gap-2.5"
            >
              {BLOG_CATEGORIES.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleCategoryChange(category)}
                    className={cn(
                      'rounded-full px-5 py-2.5 text-[14px] font-medium transition-all duration-200 sm:px-5 sm:text-[14px] cursor-pointer',
                      active
                        ? 'bg-brand text-white shadow-[0_10px_28px_-6px_rgba(3,40,238,0.8)]'
                        : 'bg-white/10 text-white/85 hover:bg-brand/70 hover:text-white'
                    )}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Post Grid */}
        {paginatedPosts.length === 0 ? (
          <div className="mt-12 rounded-[28px] border border-white/10 bg-surface p-10 text-center">
            <p className="text-base font-bold text-white">
              No articles matched &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
                setPage(1);
              }}
              className="mt-4 rounded-full bg-brand px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-brand cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeCategory}-${safePage}-${searchQuery}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.14 }}
              className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
            >
              {paginatedPosts.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}

        {/* Working Pagination */}
        {totalPages > 1 ? (
          <nav
            aria-label="Blog pagination"
            className="mt-12 flex items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              aria-label="Previous page"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-white transition-colors hover:bg-brand disabled:pointer-events-none disabled:bg-white/10 disabled:text-white/25 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setPage(num)}
                aria-current={safePage === num ? 'page' : undefined}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full text-[16px] font-bold transition-colors cursor-pointer',
                  safePage === num
                    ? 'bg-brand text-white'
                    : 'text-white/80 hover:text-blue-400'
                )}
              >
                {num}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              aria-label="Next page"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-white transition-colors hover:bg-brand disabled:pointer-events-none disabled:bg-white/10 disabled:text-white/25 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        ) : null}
      </div>
    </section>
  );
}
