export type Role = "admin" | "seller" | "buyer";

export type UserStatus = "active" | "blocked" | string;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role: Role;
  status?: UserStatus;
  isBlocked?: boolean;
  blocked?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface Session {
  id: string;
  userId: string;
  expiresAt: string;
  token?: string;
  [key: string]: unknown;
}

export interface SessionPayload {
  user: AuthUser;
  session: Session;
}

export interface ApiErrorShape {
  success?: false;
  message?: string;
  error?: string;
  errors?: unknown;
}

export interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
  // Some APIs return the payload at top-level; keep index signature for flexibility.
  [key: string]: unknown;
}

export interface PaginatedMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  success?: boolean;
  message?: string;
  data: T[];
  meta?: PaginatedMeta;
  pagination?: PaginatedMeta;
}

export type ProductStatus = "draft" | "pending" | "approved" | "rejected" | string;

export interface Product {
  _id: string;
  id?: string;
  title: string;
  slug?: string;
  description?: string;
  shortDescription?: string;
  price: number;
  discountPrice?: number;
  thumbnail?: string;
  images?: string[];
  category?: string;
  tags?: string[];
  fileUrl?: string;
  sellerId?: string;
  seller?: Pick<AuthUser, "id" | "name" | "image"> & { _id?: string };
  status?: ProductStatus;
  isFeatured?: boolean;
  averageRating?: number;
  totalReviews?: number;
  salesCount?: number;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface Category {
  _id: string;
  name: string;
  slug?: string;
  icon?: string;
  description?: string;
}

export interface Order {
  _id: string;
  buyerId?: string;
  sellerId?: string;
  items?: Array<{
    productId: string;
    title?: string;
    price?: number;
    quantity?: number;
    thumbnail?: string;
  }>;
  totalAmount?: number;
  status?: string;
  paymentStatus?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface Review {
  _id: string;
  productId: string;
  userId: string;
  user?: Pick<AuthUser, "id" | "name" | "image">;
  rating: number;
  comment?: string;
  createdAt?: string;
}

export interface DashboardStats {
  [key: string]: number | string | undefined;
}
