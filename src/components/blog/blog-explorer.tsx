'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BLOG_CATEGORIES, type BlogPost, type PostCategory } from '@/data/posts';
import { PostCard } from '@/components/shared/post-card';
import { cn } from '@/lib/utils';

const POSTS_PER_PAGE = 6;

export function BlogExplorer({ posts }: { posts: BlogPost[] }) {
  const [activeCategory, setActiveCategory] = useState<'All' | PostCategory>('All');
  const [page, setPage] = useState(1);

  const filteredPosts = useMemo(() => {
    if (activeCategory === 'All') return posts;
    return posts.filter((post) => post.category === activeCategory);
  }, [posts, activeCategory]);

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
        {/* Heading + Category Filter Pills */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <h2 className="ff-h2 text-white">Latest Posts</h2>

          <div
            role="tablist"
            aria-label="Filter articles by category"
            className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:gap-3"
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
                    'rounded-full px-5 py-2.5 text-[14px] font-medium transition-all duration-300 sm:px-6 sm:text-[15px] cursor-pointer',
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

        {/* Post Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeCategory}-${safePage}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
          >
            {paginatedPosts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </motion.div>
        </AnimatePresence>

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
