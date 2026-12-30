import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import {
  BLOG_ARTICLES,
  BLOG_CATEGORIES,
  getArticleBySlug,
  getArticleWordCount,
  type BlogArticle,
} from '../data/blogArticles';
import { AppLink, setPageMeta } from '../lib/router';

export function BlogIndexPage() {
  const [activeCategory, setActiveCategory] = useState<'All' | BlogArticle['category']>('All');

  useEffect(() => {
    setPageMeta({
      title: 'Blog | EchoGlass Music',
      description:
        'Ten in-depth articles exploring drift phonk, Haryanvi, Hindi, and Punjabi music, live radio, equalizer tuning, custom icons, and dark glass design.',
      canonicalPath: '/blog',
    });
  }, []);

  const filtered =
    activeCategory === 'All'
      ? BLOG_ARTICLES
      : BLOG_ARTICLES.filter((a) => a.category === activeCategory);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6 lg:px-8 lg:pt-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
          Music Journal
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-400">
          Ten long-form reads covering Phonk, Haryanvi, Hindi, and Punjabi music,
          live radio discovery, audio tuning, and liquid glass interface design.
        </p>
      </div>

      {/* Interactive filter controls */}
      <div
        role="tablist"
        aria-label="Filter articles by category"
        className="no-scrollbar mt-10 flex items-center gap-1 overflow-x-auto border-b border-blue-200/10 pb-4"
      >
        {BLOG_CATEGORIES.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(category)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-blue-500/20 text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Articles grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((article) => (
          <AppLink
            key={article.slug}
            href={`/blog/${article.slug}`}
            className="glass-surface-subtle group flex flex-col overflow-hidden rounded-2xl transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#040811]">
              <ImageWithFallback
                src={article.coverImage}
                alt={article.coverAlt}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="text-blue-300">{article.category}</span>
                <span aria-hidden="true">·</span>
                <span>{article.publishedDate}</span>
                <span aria-hidden="true">·</span>
                <span>{article.readTime}</span>
              </div>

              <h2 className="font-display mt-3 text-lg font-semibold leading-snug text-white group-hover:text-blue-200 transition-colors">
                {article.title}
              </h2>

              <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-400">
                {article.excerpt}
              </p>

              <div className="mt-5 flex items-center gap-1.5 text-xs font-medium text-blue-300">
                Read article
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
            </div>
          </AppLink>
        ))}
      </div>
    </main>
  );
}

export function BlogArticlePage({ slug }: { slug: string }) {
  const article = getArticleBySlug(slug);

  useEffect(() => {
    if (article) {
      setPageMeta({
        title: `${article.title} | EchoGlass Music`,
        description: article.excerpt,
        canonicalPath: `/blog/${article.slug}`,
      });
    } else {
      setPageMeta({
        title: 'Article Not Found | EchoGlass Music',
        description: 'The requested article could not be found.',
      });
    }
  }, [article]);

  if (!article) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-3xl font-semibold text-white">
          Article not found
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          This article link may have changed.
        </p>
        <AppLink
          href="/blog"
          className="glass-cta mt-6 inline-flex h-11 items-center justify-center rounded-xl px-6 text-sm font-semibold text-white"
        >
          Back to Blog
        </AppLink>
      </main>
    );
  }

  const wordCount = getArticleWordCount(article);
  const currentIndex = BLOG_ARTICLES.findIndex((a) => a.slug === article.slug);
  const related = BLOG_ARTICLES.filter((a) => a.slug !== article.slug).slice(
    currentIndex % 6,
    (currentIndex % 6) + 3
  );

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-14">
      <AppLink
        href="/blog"
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all articles
      </AppLink>

      <article className="mt-8">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 tabular-nums">
          <span className="text-blue-300">{article.category}</span>
          <span aria-hidden="true">·</span>
          <span>{article.publishedDate}</span>
          <span aria-hidden="true">·</span>
          <span>{article.readTime}</span>
          <span aria-hidden="true">·</span>
          <span>{wordCount} words</span>
        </div>

        <h1 className="font-display mt-4 text-[clamp(1.9rem,3.8vw,2.9rem)] font-semibold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
          {article.title}
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-slate-300">
          {article.excerpt}
        </p>

        <div className="mt-8 overflow-hidden rounded-3xl border border-blue-200/15 bg-[#040811]">
          <ImageWithFallback
            src={article.coverImage}
            alt={article.coverAlt}
            loading="eager"
            className="aspect-[16/10] w-full object-cover"
          />
        </div>

        <div className="mt-10 space-y-9 text-[16px] leading-[1.75] text-slate-300">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-4">
                {section.paragraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>

      {/* Related articles */}
      <section className="mt-16 border-t border-blue-200/10 pt-10">
        <h2 className="font-display text-xl font-semibold text-white">
          More from the journal
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {related.map((item) => (
            <AppLink
              key={item.slug}
              href={`/blog/${item.slug}`}
              className="group block rounded-xl border border-blue-200/10 bg-white/[0.02] p-4 transition-colors hover:bg-white/[0.05]"
            >
              <p className="text-xs text-blue-300">{item.category}</p>
              <h3 className="font-display mt-2 text-sm font-semibold leading-snug text-white group-hover:text-blue-200">
                {item.title}
              </h3>
            </AppLink>
          ))}
        </div>
      </section>
    </main>
  );
}
