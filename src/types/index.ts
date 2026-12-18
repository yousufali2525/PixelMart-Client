export type Role = "admin" | "seller" | "buyer";

export type UserStatus = "active" | "blocked";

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
  details?: unknown;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PaginatedMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type ProductStatus = "pending" | "approved" | "rejected" | "archived";

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  category?: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  previewImages: string[];
  fileType: string;
  fileSize: number;
  price: number;
  discountPrice: number | null;
  tags: string[];
  sellerId: string;
  sellerName: string;
  sellerImage: string;
  status: ProductStatus;
  rejectionReason: string;
  totalSales: number;
  rating: number;
  averageRating?: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductList {
  products: Product[];
  pagination: PaginatedMeta;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  thumbnail: string;
  sellerId: string;
  sellerName: string;
  price: number;
  finalPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  orderStatus: "pending" | "completed" | "failed" | "cancelled";
  payment: {
    gateway: string;
    status: "pending" | "paid" | "failed" | "cancelled";
    transactionId: string;
  };
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  buyerName: string;
  buyerImage: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface DashboardStats {
  [key: string]: unknown;
}