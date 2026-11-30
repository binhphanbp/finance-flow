import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BLOG_POSTS, getFeaturedPost } from '@/data/posts';
import { NewsletterSection } from '@/components/shared/newsletter-section';
import { BlogExplorer } from '@/components/blog/blog-explorer';
import { Reveal } from '@/components/ui/motion';

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Stay informed with FinanceFlow’s latest crypto research, product releases, security checklists, and portfolio tutorials.',
};

export default function BlogPage() {
  const featured = getFeaturedPost();

  return (
    <div className="pt-[110px] md:pt-[156px]">
      {/* Header + Featured Horizontal Article */}
      <section className="relative overflow-x-clip pb-16 md:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/20 blur-[130px]"
        />

        <div className="ff-container">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <h1 className="ff-h1 text-white">Blog</h1>
              <p className="max-w-[540px] text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
                Stay informed and empowered on your financial journey with
                insightful crypto research, security playbooks, and product
                updates.
              </p>
            </div>
          </Reveal>

          {/* Featured Horizontal Post */}
          <Reveal delay={0.1} className="mt-12">
            <article className="group ff-card ff-card-hover grid grid-cols-1 overflow-hidden lg:grid-cols-2">
              <div className="order-2 flex flex-col justify-between p-6 sm:p-8 md:p-12 lg:order-1">
                <div>
                  <span className="inline-flex h-9 items-center rounded-full bg-brand px-4 text-[13px] font-medium uppercase tracking-[0.06em] text-white">
                    Featured
                  </span>

                  <h2 className="mt-6 text-[24px] leading-[1.35] font-bold text-white md:text-[30px]">
                    <Link
                      href={`/blog/${featured.slug}`}
                      className="transition-colors hover:text-blue-400"
                    >
                      {featured.title}
                    </Link>
                  </h2>

                  <p className="mt-4 text-[16px] leading-[1.7] text-ink-muted md:text-[17px]">
                    {featured.excerpt}
                  </p>
                </div>

                <div className="mt-8 flex items-center gap-4 border-t border-white/10 pt-6">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-white/15">
                    <Image
                      src={featured.author.avatar}
                      alt={featured.author.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-[15px] font-bold uppercase tracking-[0.05em] text-white">
                      {featured.author.name}
                    </p>
                    <p className="mt-1 text-[14px] uppercase tracking-[0.05em] text-ink-muted">
                      {featured.publishedAt} • {featured.readTime}
                    </p>
                  </div>
                </div>
              </div>

              <Link
                href={`/blog/${featured.slug}`}
                className="relative order-1 block aspect-[16/10] w-full overflow-hidden lg:order-2 lg:aspect-auto lg:min-h-[360px]"
              >
                <Image
                  src={featured.coverImage}
                  alt={featured.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </Link>
            </article>
          </Reveal>
        </div>
      </section>

      {/* Newsletter Banner */}
      <NewsletterSection />

      {/* Filterable & Paginated Latest Posts */}
      <BlogExplorer posts={BLOG_POSTS} />
    </div>
  );
}
