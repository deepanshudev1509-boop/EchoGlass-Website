import { BLOG_PART_1 } from './blogPart1';
import { BLOG_PART_2 } from './blogPart2';
import type { BlogArticle } from './blogTypes';

export type { BlogArticle, BlogSection } from './blogTypes';

export const BLOG_ARTICLES: BlogArticle[] = [...BLOG_PART_1, ...BLOG_PART_2];

export const BLOG_CATEGORIES: Array<'All' | BlogArticle['category']> = [
  'All',
  'Genres',
  'Culture',
  'Sound & Audio',
  'Design',
];

export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((article) => article.slug === slug);
}

export function getArticleWordCount(article: BlogArticle): number {
  return article.sections
    .flatMap((section) => [section.heading, ...section.paragraphs])
    .join(' ')
    .trim()
    .split(/\s+/).length;
}
