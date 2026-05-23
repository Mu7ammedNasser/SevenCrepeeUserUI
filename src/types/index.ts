export interface CategoryDto {
  id: number;
  nameEn: string;
  nameAr: string;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
  isActive?: boolean;
  imageUrl?: string | null;
}

export interface Category {
  id: number;
  nameEn?: string;
  nameAr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  imageUrl?: string;
}

export interface ProductVariantDto {
  id: number;
  nameEn: string;
  nameAr: string;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
  price: number;
  isActive: boolean;
  productId: number;
}

export interface ProductVariant {
  id: number;
  nameEn?: string;
  nameAr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  price: number;
  isActive: boolean;
  productId: number;
}

export interface ExtraDto {
  id: number;
  nameEn: string;
  nameAr: string;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
  price: number;
  isActive: boolean;
}

export interface Extra {
  id: number;
  nameEn?: string;
  nameAr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  price: number;
}

export interface ProductDto {
  id: number;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
  basePrice: number;
  isActive: boolean;
  hasVariants: boolean;
  imageUrl?: string | null;
  categoryDto: CategoryDto;
  variantDtos: ProductVariantDto[];
}

export interface Product {
  id: number;
  slug?: string;
  nameEn?: string;
  nameAr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  basePrice: number;
  isActive: boolean;
  hasVariants: boolean;
  categoryId: number;
  imageUrl?: string;
  variants?: ProductVariant[];
  extras?: Extra[];
  categoryDto?: CategoryDto;
  variantDtos?: ProductVariantDto[];
}

export interface AreaDto {
  id: number;
  nameAr: string;
  nameEn: string;
  shippingPrice: number;
  isActive: boolean;
}

export interface Area {
  id: number;
  nameAr?: string;
  nameEn?: string;
  shippingPrice: number;
}

export interface CartItemExtraDto {
  id: number;
  extraName: string;
  price: number;
}

export interface CartItemDto {
  id: number;
  cartId: number;
  productId: number;
  variantId?: number | null;
  quantity: number;
  unitPrice: number;
  note?: string | null;
  extras: CartItemExtraDto[];
}

export interface CartDto {
  id: number;
  userId: string;
  status: string;
  couponCode?: string | null;
  cartItems: CartItemDto[];
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
}

export interface CartItem {
  id: number;
  productId: number;
  variantId?: number | null;
  quantity: number;
  notes?: string;
  note?: string;
  product?: Product;
  variant?: ProductVariant;
  extras?: Extra[];
  unitPrice?: number;
  totalPrice?: number;
}

export interface Cart {
  id?: number;
  items: CartItem[];
  totalPrice?: number;
}

export interface OrderItemExtraDto {
  id: number;
  extraId: number;
  extraName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderItemDto {
  id: number;
  productId: number;
  productName: string;
  variantId?: number | null;
  variantName?: string | null;
  quantity: number;
  unitPrice: number;
  note?: string | null;
  extras: OrderItemExtraDto[];
}

export interface OrderResponseDto {
  id: number;
  userId: string;
  status: string;
  subtotal: number;
  shippingPrice: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  shippingAddress: string;
  customerName: string;
  phoneNumber: string;
  areaId: number;
  address?: string;
  createdAt?: string;
}

export interface OrderDetailsDto extends OrderResponseDto {
  areaNameEn: string;
  areaNameAr: string;
  items: OrderItemDto[];
}

export type PaymentMethod = "cash" | "online";

export interface PlaceOrderDto {
  paymentMethod: PaymentMethod;
  areaId: number;
  shippingAddress: string;
  customerName: string;
  phoneNumber: string;
}

export interface AuthUser {
  id?: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

export interface LoginResponse {
  token?: string;
  accessToken?: string;
  user?: AuthUser;
  email?: string;
  firstName?: string;
  lastName?: string;
}
