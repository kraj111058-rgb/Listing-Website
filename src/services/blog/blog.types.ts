import type { BlogAuthorStatus, BlogCategoryStatus, BlogStatus } from "@/enums";
import type { PaginatedResponse, PaginationParams } from "@/types";

// Blog Category
export interface BlogCategoryData {
  id: string;
  name: string;
  slug: string;
  status: BlogCategoryStatus;
  created_at: string;
  updated_at: string;
  blogs?: { count: number }[];
}

export type BlogCategoryResponse = PaginatedResponse<BlogCategoryData>;

// Blog Author
export interface BlogAuthorData {
  id: string;
  name: string;
  role: string;
  about: string | null;
  avatar: string;
  instagram: string | null;
  facebook: string | null;
  twitter: string | null;
  linkedin: string | null;
  status: BlogAuthorStatus;
  created_at: string;
  updated_at: string;
}

// Blog Post Query Params
export interface BlogPostQueryParams extends PaginationParams {
  search?: string;
  status?: string;
  categoryId?: string;
}

// Blog Post Data
export interface BlogPostData {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  author_id: string;
  tags: string[];
  image: string;
  excerpt: string;
  content: string;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  views: number;
  status: BlogStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

// Blog Post with joined Category & Author Profile
export interface BlogPostDataWithCategory extends BlogPostData {
  category?: BlogCategoryData | null;
  author_profile?: BlogAuthorData | null;
}

export type BlogPostResponse = PaginatedResponse<BlogPostDataWithCategory>;
