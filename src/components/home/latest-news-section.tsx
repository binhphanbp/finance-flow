import { BLOG_POSTS } from '@/data/posts';
import { PostCard } from '@/components/shared/post-card';
import { LinkButton } from '@/components/ui/button';
import { Reveal, StaggerContainer, StaggerItem } from '@/components/ui/motion';

export function LatestNewsSection() {
  const latestPosts = BLOG_POSTS.filter((p) => !p.featured).slice(0, 3);

  return (
    <section className="py-12 md:py-16">
      <div className="ff-container">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <h2 className="ff-h2 text-white">Browse our latest news</h2>
            <p className="max-w-[460px] text-[16px] leading-relaxed text-ink-muted md:text-[18px]">
              Stay updated with the latest market intelligence, product releases,
              and on-chain analysis from FinanceFlow.
            </p>
          </div>
        </Reveal>

        <StaggerContainer className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {latestPosts.map((post, idx) => (
            <StaggerItem
              key={post.slug}
              className={idx === 2 ? 'md:col-span-2 lg:col-span-1' : undefined}
            >
              <PostCard post={post} horizontalOnTablet={idx === 2} />
            </StaggerItem>
          ))}
        </StaggerContainer>

        <Reveal delay={0.15} className="mt-11 flex justify-center">
          <LinkButton href="/blog" variant="transparent">
            View All Articles
          </LinkButton>
        </Reveal>
      </div>
    </section>
  );
}
