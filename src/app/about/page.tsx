import type { Metadata } from 'next';
import Image from 'next/image';
import { CORE_VALUES, TEAM_MEMBERS, TIMELINE_MILESTONES } from '@/data/content';
import { COMPANY_CREDENTIALS } from '@/data/site';
import { InvestorsStrip } from '@/components/shared/investors-strip';
import { Reveal, StaggerContainer, StaggerItem } from '@/components/ui/motion';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Discover FinanceFlow’s mission, security architecture, milestones from 2021 to 2026, and leadership team shaping accessible digital finance.',
};

export default function AboutPage() {
  return (
    <div className="pt-[110px] md:pt-[156px]">
      {/* Page Intro */}
      <section className="relative overflow-x-clip pb-12 md:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/16 blur-[130px]"
        />
        <div className="ff-container">
          <Reveal className="mx-auto max-w-[660px] text-center">
            <h1 className="ff-h1 text-white">About FinanceFlow</h1>
            <p className="mt-5 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
              Built by payments infrastructure and security engineers to bridge
              institutional MPC custody with fast, intuitive portfolio tools for
              everyday and professional crypto investors.
            </p>
          </Reveal>

          {/* Company & Compliance Credentials Bar */}
          <Reveal delay={0.08} className="mt-14">
            <div className="grid grid-cols-2 gap-6 border-y border-white/10 py-8 md:grid-cols-4">
              {COMPANY_CREDENTIALS.map((cred) => (
                <div key={cred.label} className="text-center">
                  <p className="text-xl font-bold text-white md:text-2xl">
                    {cred.value}
                  </p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle">
                    {cred.label}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* What Drives FinanceFlow */}
      <section className="py-12 md:py-20">
        <div className="ff-container">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <h2 className="ff-h2 text-white">What drives FinanceFlow?</h2>
              <p className="max-w-[496px] text-[16px] leading-relaxed text-ink-muted md:text-[18px]">
                Four operating principles that guide our custody engineering,
                fee structure, and client transparency.
              </p>
            </div>
          </Reveal>

          <StaggerContainer className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2">
            {CORE_VALUES.map((val) => (
              <StaggerItem key={val.id}>
                <div className="ff-card ff-card-hover flex h-full flex-col gap-6 p-8 sm:flex-row sm:items-start md:px-9 md:py-12">
                  <Image
                    src={val.icon}
                    alt=""
                    width={68}
                    height={68}
                    className="h-[68px] w-[68px] shrink-0"
                  />
                  <div>
                    <h3 className="text-[18px] font-bold uppercase tracking-[0.06em] text-white">
                      {val.title}
                    </h3>
                    <p className="mt-2.5 text-[16px] leading-[1.7] text-ink-muted">
                      {val.description}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Our Mission & Our Story */}
      <section className="relative overflow-hidden py-16 md:py-28">
        <div className="ff-container">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
            <Reveal className="space-y-14 lg:col-span-6">
              <div>
                <h2 className="ff-h2 text-white">Our mission</h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-ink-muted md:text-[18px]">
                  FinanceFlow is on a quest to redefine the digital financial
                  ecosystem with state-of-the-art, accessible tools. Our mission
                  is to democratize global markets—making trading, custody, and
                  wealth tracking fast, intuitive, and secure for everyone.
                </p>
                <p className="mt-6 text-[16px] leading-[1.75] text-ink-muted md:text-[18px]">
                  By fostering open innovation and prioritizing user sovereignty,
                  we are building resilient financial infrastructure that delivers
                  lasting value today and for generations to come.
                </p>
              </div>

              <div>
                <h2 className="ff-h2 text-white">Our story</h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-ink-muted md:text-[18px]">
                  The genesis of FinanceFlow began with a small team of engineers
                  and economists who recognized that digital assets needed
                  institutional-grade security paired with consumer-grade design.
                  Over the years, we have expanded globally, scaled across 350+
                  assets, and earned the trust of traders and long-term investors
                  worldwide.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="lg:col-span-6 lg:pl-6">
              <div className="relative overflow-hidden rounded-[40px] border border-white/8">
                <Image
                  src="/img/our-01.jpg"
                  alt="Global financial connectivity artwork"
                  width={760}
                  height={760}
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="h-auto w-full object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Sticky Timeline */}
      <section className="py-16 md:py-28">
        <div className="ff-container">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
            {/* Sticky Left Heading */}
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <Reveal>
                  <h2 className="ff-h2 text-white">Timeline</h2>
                  <p className="mt-4 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
                    Whether you’re a seasoned investor or exploring crypto for
                    the first time, follow the milestones that shaped FinanceFlow
                    into a global platform.
                  </p>
                </Reveal>
              </div>
            </div>

            {/* Right Milestone List */}
            <div className="space-y-10 lg:col-span-7 lg:col-start-6">
              {TIMELINE_MILESTONES.map((item, idx) => (
                <Reveal key={item.year} delay={idx * 0.05}>
                  <div className="group relative border-b border-white/25 pb-10 pl-10 md:pl-16">
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 left-0 flex h-5 w-5 items-center justify-center rounded-full bg-white transition-transform duration-300 group-hover:scale-125 group-hover:bg-brand md:h-6 md:w-6"
                    >
                      <span className="h-2 w-2 rounded-full bg-brand transition-colors group-hover:bg-white" />
                    </span>

                    <p className="text-[26px] font-bold tracking-tight text-white md:text-[30px]">
                      {item.year}
                    </p>
                    <h3 className="mt-4 text-[18px] font-bold uppercase tracking-[0.06em] text-white">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-[16px] leading-[1.7] text-ink-muted">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our Team */}
      <section className="py-14 md:py-20">
        <div className="ff-container">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <h2 className="ff-h2 text-white">Our Team</h2>
              <p className="max-w-[496px] text-[16px] leading-relaxed text-ink-muted md:text-[18px]">
                Meet the dedicated leaders driving engineering excellence and
                product innovation behind FinanceFlow.
              </p>
            </div>
          </Reveal>

          <StaggerContainer className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-5 lg:gap-7">
            {TEAM_MEMBERS.map((member) => (
              <StaggerItem key={member.name}>
                <div className="group ff-card ff-card-hover flex h-full flex-col p-5 lg:p-6">
                  <div className="relative aspect-[327/390] w-full overflow-hidden rounded-[30px] bg-surface-elevated">
                    <Image
                      src={member.avatar}
                      alt={member.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-6 pb-2 text-center lg:mt-7">
                    <h3 className="text-[15px] font-bold uppercase tracking-[0.04em] text-white lg:text-[18px] lg:tracking-[0.06em]">
                      {member.name}
                    </h3>
                    <p className="mt-1 text-[12px] font-bold uppercase tracking-[0.06em] text-blue-300 lg:text-[13px] lg:tracking-[0.08em]">
                      {member.role}
                    </p>
                    <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">
                      {member.bio}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Investors */}
      <InvestorsStrip
        title="Investors"
        description="Backed by forward-thinking global venture firms committed to open, accessible financial infrastructure."
        className="py-20 md:py-28"
      />
    </div>
  );
}
