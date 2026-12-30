export interface BlogSection {
  heading: string;
  paragraphs: string[];
}

export interface BlogArticle {
  slug: string;
  title: string;
  category: 'Genres' | 'Sound & Audio' | 'Design' | 'Culture';
  publishedDate: string;
  readTime: string;
  excerpt: string;
  coverImage: string;
  coverAlt: string;
  sections: BlogSection[];
}
