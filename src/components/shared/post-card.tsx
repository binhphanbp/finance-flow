import Image from 'next/image';
import Link from 'next/link';
import type { BlogPost } from '@/data/posts';
import { cn } from '@/lib/utils';

interface PostCardProps {
  post: BlogPost;
  className?: string;
  horizontalOnTablet?: boolean;
}

export function PostCard({
  post,
  className,
  horizontalOnTablet = false,
}: PostCardProps) {
  return (
    <article
      className={cn(
        'group ff-card ff-card-hover flex h-full flex-col overflow-hidden',
        horizontalOnTablet && 'md:grid md:grid-cols-12 lg:flex lg:flex-col',
        className
      )}
    >
      <Link
        href={`/blog/${post.slug}`}
        className={cn(
          'relative block aspect-[382/215] w-full overflow-hidden bg-surface-elevated',
          horizontalOnTablet && 'md:col-span-5 md:aspect-auto md:h-full lg:aspect-[382/215] lg:h-auto'
        )}
      >
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </Link>

      <div
        className={cn(
          'relative flex flex-1 flex-col px-6 pt-10 pb-7 md:px-7 md:pb-8',
          horizontalOnTablet && 'md:col-span-7 md:justify-between md:pt-8 lg:pt-10'
        )}
      >
        {/* Floating pill category tag */}
        <span
          className={cn(
            'absolute -top-[18px] left-6 inline-flex h-9 items-center rounded-full bg-brand px-4 text-[13px] font-medium uppercase tracking-[0.06em] text-white shadow-md md:left-7',
            horizontalOnTablet && 'md:static md:mb-4 md:w-fit md:shadow-none lg:absolute lg:-top-[18px] lg:left-7 lg:mb-0 lg:shadow-md'
          )}
        >
          {post.category}
        </span>

        <div className="flex-1 border-b border-white/10 pb-6">
          <h3 className="ff-h3 line-clamp-2 text-white">
            <Link
              href={`/blog/${post.slug}`}
              className="block transition-colors duration-300 hover:text-blue-400"
            >
              {post.title}
            </Link>
          </h3>
          <p className="mt-3 line-clamp-3 text-[16px] leading-[1.65] text-ink-muted">
            {post.excerpt}
          </p>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-white/10">
            <Image
              src={post.author.avatar}
              alt={post.author.name}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold uppercase tracking-[0.05em] text-white">
              {post.author.name}
            </p>
            <p className="mt-1 text-[14px] uppercase tracking-[0.05em] text-ink-muted">
              {post.publishedAt}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
