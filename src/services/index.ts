import { api, API_BASE_URL } from "@/core/api/client";
import type {
  Area,
  AreaDto,
  Cart,
  CartDto,
  CartItemDto,
  Category,
  CategoryDto,
  Extra,
  ExtraDto,
  OrderDetailsDto,
  OrderItemDto,
  OrderResponseDto,
  PlaceOrderDto,
  Product,
  ProductDto,
  ProductVariant,
  ProductVariantDto,
} from "@/types";

const unwrap = <T>(d: any): T => {
  if (d?.data !== undefined && (d?.success !== undefined || d?.isSuccess !== undefined)) {
    return d.data as T;
  }

  return d as T;
};

const unwrapData = <T>(d: any): T => (d?.data !== undefined ? (d.data as T) : (d as T));

const resolveImageUrl = (url?: string | null): string | undefined => {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  const normalized = url.startsWith("/") ? url : `/${url}`;
  return `${API_BASE_URL}${normalized}`;
};

const normalizeCategory = (c: CategoryDto | Category): Category => ({
  id: c.id,
  nameEn: c.nameEn,
  nameAr: c.nameAr,
  descriptionEn: c.descriptionEn ?? undefined,
  descriptionAr: c.descriptionAr ?? undefined,
  imageUrl: resolveImageUrl(c.imageUrl),
});

const normalizeVariant = (v: ProductVariantDto | ProductVariant): ProductVariant => ({
  id: v.id,
  nameEn: v.nameEn,
  nameAr: v.nameAr,
  descriptionEn: v.descriptionEn ?? undefined,
  descriptionAr: v.descriptionAr ?? undefined,
  price: v.price,
  isActive: "isActive" in v ? v.isActive : true,
  productId: v.productId,
});

const normalizeExtra = (e: ExtraDto | Extra): Extra => ({
  id: e.id,
  nameEn: e.nameEn,
  nameAr: e.nameAr,
  descriptionEn: e.descriptionEn ?? undefined,
  descriptionAr: e.descriptionAr ?? undefined,
  price: e.price,
});

const normalizeProduct = (p: ProductDto | Product): Product => ({
  id: p.id,
  slug: "slug" in p ? p.slug : p.slug,
  nameEn: p.nameEn,
  nameAr: p.nameAr,
  descriptionEn: p.descriptionEn ?? undefined,
  descriptionAr: p.descriptionAr ?? undefined,
  basePrice: (p as ProductDto).basePrice ?? (p as Product).basePrice,
  isActive: (p as ProductDto).isActive ?? (p as Product).isActive,
  hasVariants: (p as ProductDto).hasVariants ?? (p as Product).hasVariants,
  categoryId: (p as Product).categoryId ?? (p as ProductDto).categoryDto?.id ?? 0,
  imageUrl: resolveImageUrl(p.imageUrl),
  variants: (p as Product).variants ?? (p as ProductDto).variantDtos?.map(normalizeVariant),
  extras: (p as Product).extras,
  categoryDto: (p as Product).categoryDto ?? (p as ProductDto).categoryDto,
  variantDtos: (p as Product).variantDtos ?? (p as ProductDto).variantDtos,
});

const normalizeArea = (a: AreaDto | Area): Area => ({
  id: a.id,
  nameAr: a.nameAr,
  nameEn: a.nameEn,
  shippingPrice: a.shippingPrice,
});

const normalizeOrderItem = (item: any): OrderItemDto => {
  const product = item.product ?? item.productDto ?? item.productDetails;
  const variant = item.variant ?? item.variantDto;
  const extrasRaw =
    item.extras ??
    item.orderItemExtras ??
    item.extraDtos ??
    item.extrasDtos ??
    item.itemsExtras ??
    [];
  const extras = Array.isArray(extrasRaw)
    ? extrasRaw.map((extra: any) => ({
        id: extra.id ?? extra.extraId ?? 0,
        extraId: extra.extraId ?? extra.id ?? 0,
        extraName: extra.extraName ?? extra.name ?? extra.extra?.name ?? "",
        quantity: extra.quantity ?? 1,
        unitPrice: extra.unitPrice ?? extra.price ?? 0,
      }))
    : [];

  return {
    id: item.id ?? item.orderItemId ?? 0,
    productId: item.productId ?? product?.id ?? 0,
    productName: item.productName ?? product?.nameEn ?? product?.nameAr ?? item.name ?? "",
    variantId: item.variantId ?? variant?.id ?? null,
    variantName: item.variantName ?? variant?.nameEn ?? variant?.nameAr ?? undefined,
    quantity: item.quantity ?? item.qty ?? 1,
    unitPrice: item.unitPrice ?? item.price ?? 0,
    note: item.note ?? item.notes ?? undefined,
    extras,
  };
};

const normalizeOrderDetails = (raw: any): OrderDetailsDto => {
  const data = unwrapData<any>(raw);
  const base = data && typeof data === "object" ? data : {};
  const itemsRaw =
    base?.items ??
    base?.orderItems ??
    base?.orderItemDtos ??
    base?.orderItemsDtos ??
    base?.itemsDtos ??
    [];
  const items = Array.isArray(itemsRaw) ? itemsRaw.map(normalizeOrderItem) : [];
  return { ...base, items } as OrderDetailsDto;
};

export const CategoryService = {
  list: () =>
    api.get("/api/Category").then((r) => unwrap<CategoryDto[]>(r.data).map(normalizeCategory)),
  get: (id: number) =>
    api.get(`/api/Category/${id}`).then((r) => normalizeCategory(unwrap<CategoryDto>(r.data))),
};

export const ProductService = {
  active: () =>
    api.get("/api/Product/active").then((r) => unwrap<ProductDto[]>(r.data).map(normalizeProduct)),
  get: (id: number) =>
    api.get(`/api/Product/${id}`).then((r) => normalizeProduct(unwrap<ProductDto>(r.data))),
};

export const VariantService = {
  list: () =>
    api
      .get("/api/ProductVariant")
      .then((r) => unwrap<ProductVariantDto[]>(r.data).map(normalizeVariant)),
};

export const ExtrasService = {
  list: () => api.get("/api/Extras").then((r) => unwrap<ExtraDto[]>(r.data).map(normalizeExtra)),
};

export const AreaService = {
  list: () => api.get("/api/Area").then((r) => unwrap<AreaDto[]>(r.data).map(normalizeArea)),
};

export const CartService = {
  get: () =>
    api.get("/api/Cart").then(async (r) => {
      const raw = unwrap<CartDto | any>(r.data);
      if (!raw) {
        return { items: [] } as Cart;
      }

      const rawItems: CartItemDto[] = raw.items ?? raw.cartItems ?? [];
      const productIds = Array.from(new Set(rawItems.map((it) => it.productId).filter(Boolean)));
      const productEntries = await Promise.all(
        productIds.map(async (id) => {
          try {
            return [id, await ProductService.get(id)] as const;
          } catch {
            return [id, undefined] as const;
          }
        }),
      );
      const productById = new Map<number, Product>();
      for (const [id, product] of productEntries) {
        if (product) productById.set(id, product);
      }

      const items = rawItems.map((it: any) => {
        const product = it.product ? normalizeProduct(it.product) : productById.get(it.productId);
        const variant = it.variant
          ? normalizeVariant(it.variant)
          : product?.variants?.find((v) => v.id === it.variantId);

        const extras = (it.extras || []).map((e: any) =>
          e?.extraName
            ? { id: e.id, nameEn: e.extraName, nameAr: e.extraName, price: e.price }
            : normalizeExtra(e),
        );
        const extrasSum = extras.reduce((sum: number, e: any) => sum + (e.price ?? 0), 0);
        const baseUnitPrice = it.unitPrice ?? it.price ?? variant?.price ?? product?.basePrice ?? 0;
        const computedTotal = (baseUnitPrice + extrasSum) * (it.quantity ?? 1);

        return {
          id: it.id,
          productId: it.productId,
          variantId: it.variantId ?? null,
          quantity: it.quantity ?? 1,
          notes: it.notes ?? it.note,
          unitPrice: it.unitPrice ?? it.price,
          totalPrice: it.totalPrice ?? computedTotal,
          product,
          variant,
          extras,
        };
      });

      return {
        id: raw.id,
        items,
        totalPrice: raw.totalPrice ?? raw.totalAmount,
      } as Cart;
    }),
  add: (body: {
    productId: number;
    variantId?: number | null;
    quantity: number;
    extraIds?: number[];
    notes?: string;
  }) => api.post("/api/Cart", body).then((r) => r.data),
  update: (cartItemId: number, quantity: number) =>
    api.put(`/api/Cart/items/${cartItemId}`, { quantity }).then((r) => r.data),
  remove: (productId: number) => api.delete(`/api/Cart/items/${productId}`).then((r) => r.data),
  clear: () => api.delete("/api/Cart/clear").then((r) => r.data),
};

export const OrderService = {
  place: (body: PlaceOrderDto) => api.post("/api/Order/place-order", body).then((r) => r.data),
  listUserOrders: (status?: string) =>
    api
      .get("/api/Order/user/orders", { params: status ? { status } : undefined })
      .then((r) => unwrap<OrderResponseDto[]>(r.data)),
  getDetails: async (orderId: number) => {
    const candidates = [
      `/api/Order/admin/orders/${orderId}`,
      `/api/Order/user/orders/${orderId}`,
      `/api/Order/${orderId}`,
      `/api/Order/${orderId}/details`,
      `/api/Order/details/${orderId}`,
      `/api/Order/order-details/${orderId}`,
      `/api/Order/user/order-details/${orderId}`,
      `/api/Order/details?orderId=${orderId}`,
      `/api/Order/order-details?orderId=${orderId}`,
    ];
    let lastError: any = null;
    for (const url of candidates) {
      try {
        const res = await api.get(url);
        return normalizeOrderDetails(res.data);
      } catch (error: any) {
        const status = error?.response?.status;
        if (
          status &&
          status !== 400 &&
          status !== 401 &&
          status !== 403 &&
          status !== 404 &&
          status !== 405
        ) {
          throw error;
        }
        lastError = error;
      }
    }
    throw lastError ?? new Error("Order details not found");
  },
};

export const AuthService = {
  login: (email: string, password: string) =>
    api.post("/api/Auth/login", { email, password }).then((r) => r.data),
  register: (body: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => api.post("/api/Auth/register", body).then((r) => r.data),
  confirmEmail: (userId: string, token: string) =>
    api
      .get("/api/Auth/confirm-email", { params: { UserId: userId, Token: token } })
      .then((r) => r.data),
  forget: (email: string) => api.post("/api/Auth/forget-password", { email }).then((r) => r.data),
  reset: (body: {
    email: string;
    token: string;
    newPassword: string;
    confirmPassword: string;
  }) => api.post("/api/Auth/reset-password", body).then((r) => r.data),
};
