import type { ListingStatus } from "@/enums";
import type { PaginatedResponse, PaginationParams } from "@/types";
import type { ListingWithRelations } from "../listing/listing.types";

export interface ListingServiceProductData {
  id: string;
  listing_id: string;
  user_id: string;
  name: string;
  category: string;
  description: string;
  price: number | null;
  image?: string | null;
  popular: boolean;
  status: ListingStatus;
  created_at: string;
  updated_at: string;
}

export interface ListingServiceProductWithListing extends ListingServiceProductData {
  listing?: ListingWithRelations | null;
}

export interface MyServiceProductsQueryParams extends PaginationParams {
  search?: string;
  category?: string;
  status?: ListingStatus | "All";
}

export type MyServiceProductsResponse = PaginatedResponse<ListingServiceProductData>;

export interface ListingServicesSummaryResponse {
  totalCount: number;
  categories: string[];
}

export interface CreateServiceProductPayload {
  listing_id: string;
  name: string;
  category: string;
  description: string;
  price?: number | null;
  image?: string | null;
  popular?: boolean;
  status?: ListingStatus;
}

export interface UpdateServiceProductPayload {
  id: string;
  name: string;
  category: string;
  description: string;
  price?: number | null;
  image?: string | null;
  popular?: boolean;
  status?: ListingStatus;
}

export interface ToggleServiceProductStatusPayload {
  id: string;
  status: ListingStatus;
}
