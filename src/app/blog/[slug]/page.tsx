import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock } from 'lucide-react';
import { BLOG_POSTS, getPostBySlug } from '@/data/posts';
import { SITE_CONFIG } from '@/data/site';
import { ShareBar } from '@/components/blog/share-bar';
import { NewsletterSection } from '@/components/shared/newsletter-section';
import { PostCard } from '@/components/shared/post-card';
import { LinkButton } from '@/components/ui/button';
import { Reveal } from '@/components/ui/motion';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) {
    return { title: 'Article Not Found' };
  }

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      images: [{ url: post.coverImage }],
    },
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    image: `${SITE_CONFIG.url}${post.coverImage}`,
    datePublished: post.publishedAt,
    author: {
      '@type': 'Person',
      name: post.author.name,
      jobTitle: post.author.role,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
  };

  return (
    <div className="pt-[124px] md:pt-[156px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <article className="pb-20 md:pb-28">
        <div className="ff-container">
          {/* Header Meta */}
          <div className="mx-auto max-w-[920px]">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-ink-muted transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Blog
            </Link>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative h-[60px] w-[60px] shrink-0 overflow-hidden rounded-full ring-2 ring-white/15">
                  <Image
                    src={post.author.avatar}
                    alt={post.author.name}
                    fill
                    sizes="60px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-[16px] font-bold uppercase tracking-[0.06em] text-white">
                    {post.author.name}
                  </p>
                  <p className="mt-1 text-[14px] uppercase tracking-[0.05em] text-ink-muted">
                    {post.author.role} • {post.publishedAt}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 items-center rounded-full bg-brand px-4 text-xs font-bold uppercase tracking-widest text-white">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readTime}
                </span>
              </div>
            </div>

            <h1 className="ff-h1 mt-8 text-white">{post.title}</h1>
            <p className="mt-6 text-[17px] leading-[1.8] text-ink-muted md:text-[19px]">
              {post.intro}
            </p>
          </div>

          {/* Wide Cover Image */}
          <Reveal className="mt-12 md:mt-16">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[36px] border border-white/10 shadow-[0_24px_70px_-20px_rgba(1,7,37,0.9)]">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                priority
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          {/* Article Body */}
          <div className="mx-auto mt-12 max-w-[920px] space-y-11 md:mt-16">
            {post.sections.map((section, idx) => (
              <div key={section.heading} className="space-y-4">
                {section.level === 2 ? (
                  <h2 className="ff-h2 text-white">{section.heading}</h2>
                ) : (
                  <h3 className="text-[24px] leading-snug font-bold text-white md:text-[28px]">
                    {section.heading}
                  </h3>
                )}

                {section.paragraphs.map((paragraph, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-[16px] leading-[1.8] text-ink-muted md:text-[18px]"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.bullets ? (
                  <ul className="mt-5 space-y-3 pl-1">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="relative pl-7 text-[16px] leading-[1.75] text-white/90 md:text-[18px]"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute top-[13px] left-2 h-2 w-2 rounded-full bg-brand"
                        />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {/* Insert article figure after second section */}
                {idx === 1 ? (
                  <figure className="pt-6">
                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[28px] border border-white/10">
                      <Image
                        src={post.inlineImage}
                        alt={post.inlineCaption}
                        fill
                        sizes="(max-width: 920px) 100vw, 920px"
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="mt-4 text-center text-[15px] italic text-ink-subtle">
                      {post.inlineCaption}
                    </figcaption>
                  </figure>
                ) : null}
              </div>
            ))}

            {/* Pull Quote */}
            <blockquote className="rounded-[30px] border border-brand/35 bg-surface px-8 py-9 md:px-12 md:py-11">
              <p className="text-[18px] leading-[1.75] font-medium text-white md:text-[21px]">
                “{post.quote}”
              </p>
            </blockquote>

            {/* Share Row */}
            <div className="border-t border-white/12 pt-8">
              <ShareBar title={post.title} slug={post.slug} />
            </div>
          </div>
        </div>
      </article>

      {/* Newsletter */}
      <NewsletterSection />

      {/* Related Latest Posts */}
      <section className="py-20 md:py-28">
        <div className="ff-container">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="ff-h2 text-white">Latest Posts</h2>
            <LinkButton href="/blog" variant="transparent" size="sm">
              View All
            </LinkButton>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {relatedPosts.map((item, idx) => (
              <div
                key={item.slug}
                className={idx === 2 ? 'md:col-span-2 lg:col-span-1' : undefined}
              >
                <PostCard post={item} horizontalOnTablet={idx === 2} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
