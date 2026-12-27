import type { CategorySortBy, CategoryStatus, SortOrder } from "@/enums";
import type { PaginationParams } from "@/types";

export interface CategoryQueryParams extends PaginationParams {
  search?: string;
  sortBy?: CategorySortBy;
  sortOrder?: SortOrder;
}

export interface CategoryData {
  id: string;
  name: string;
  slug: string;
  image: string;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  status: CategoryStatus;
  created_at: string;
  updated_at: string;
  listings?: { count: number }[];
}

export type CategoryResponse = CategoryData[];
