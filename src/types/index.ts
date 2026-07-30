import type {
  Role,
  ClientType,
  OrderStatus,
  LeadType,
  LeadStatus,
  Product,
  Order,
  OrderItem,
  SweetItem,
  BlogPost,
  Review,
  FaqItem,
  Lead,
  User,
} from "@prisma/client";

export type {
  Role,
  ClientType,
  OrderStatus,
  LeadType,
  LeadStatus,
  Product,
  Order,
  OrderItem,
  SweetItem,
  BlogPost,
  Review,
  FaqItem,
  Lead,
  User,
};

export type CartItemCustom = {
  composition?: string[];
  sweetItemIds?: string[];
  note?: string;
};

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  custom?: CartItemCustom;
};

export type ProductFilters = {
  tags?: string[];
  isCorporate?: boolean;
  isKids?: boolean;
  isPopular?: boolean;
  isNew?: boolean;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
};

export type CheckoutFormData = {
  clientType: ClientType;
  name: string;
  phone: string;
  email: string;
  company?: string;
  inn?: string;
  comment?: string;
};

export type OrderWithItems = Order & {
  items: (OrderItem & {
    product?: Product | null;
  })[];
};

export type ProductVariant = {
  id: string;
  name: string;
  price?: number;
  stock?: number;
};

export type SessionUser = {
  id: string;
  email: string;
  name?: string | null;
  role: Role;
};

export type ApiSuccess<T> = {
  ok: true;
  data: T;
};

export type ApiError = {
  ok: false;
  error: string;
};

export type ApiResult<T> = ApiSuccess<T> | ApiError;
