import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").default(""),
  imageUrl: text("image_url").default(""),
  sortOrder: integer("sort_order").default(0),
  isActive: integer("is_active").default(1),
  createdAt: text("created_at").notNull(),
});

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").default(""),
  imageUrl: text("image_url").default(""),
  categoryId: integer("category_id").references(() => categories.id),
  basePricePaisa: integer("base_price_paisa").notNull().default(0),
  promoPricePaisa: integer("promo_price_paisa"),
  isAvailable: integer("is_available").default(1),
  isFeatured: integer("is_featured").default(0),
  isOutOfStock: integer("is_out_of_stock").default(0),
  sortOrder: integer("sort_order").default(0),
  availableFrom: text("available_from").default(""),
  availableTo: text("available_to").default(""),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const productSizes = sqliteTable("product_sizes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  productId: integer("product_id").notNull().references(() => products.id),
  name: text("name").notNull(),
  pricePaisa: integer("price_paisa").notNull(),
  sortOrder: integer("sort_order").default(0),
});

export const productAddons = sqliteTable("product_addons", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  productId: integer("product_id").notNull().references(() => products.id),
  name: text("name").notNull(),
  pricePaisa: integer("price_paisa").notNull().default(0),
  sortOrder: integer("sort_order").default(0),
  isAvailable: integer("is_available").default(1),
});

export const deals = sqliteTable("deals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").default(""),
  imageUrl: text("image_url").default(""),
  dealPricePaisa: integer("deal_price_paisa").notNull(),
  originalPricePaisa: integer("original_price_paisa"),
  startDate: text("start_date").default(""),
  endDate: text("end_date").default(""),
  isActive: integer("is_active").default(1),
  isFeatured: integer("is_featured").default(0),
  sortOrder: integer("sort_order").default(0),
  createdAt: text("created_at").notNull(),
});

export const dealItems = sqliteTable("deal_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  dealId: integer("deal_id").notNull().references(() => deals.id),
  productId: integer("product_id"),
  name: text("name").notNull(),
  quantity: integer("quantity").default(1),
  unitPricePaisa: integer("unit_price_paisa").default(0),
});

export const banners = sqliteTable("banners", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  subtitle: text("subtitle").default(""),
  imageUrl: text("image_url").default(""),
  linkUrl: text("link_url").default(""),
  sortOrder: integer("sort_order").default(0),
  isActive: integer("is_active").default(1),
});

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderNumber: text("order_number").notNull().unique(),
  trackingRef: text("tracking_ref").notNull().unique(),
  customerName: text("customer_name").default(""),
  phone: text("phone").notNull(),
  address: text("address").default(""),
  notes: text("notes").default(""),
  latitude: real("latitude"),
  longitude: real("longitude"),
  subtotalPaisa: integer("subtotal_paisa").notNull(),
  deliveryFeePaisa: integer("delivery_fee_paisa").notNull().default(0),
  totalPaisa: integer("total_paisa").notNull(),
  status: text("status").notNull().default("received"),
  paymentMethod: text("payment_method").default("Cash on Delivery"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").notNull().references(() => orders.id),
  productId: integer("product_id"),
  productName: text("product_name").notNull(),
  sizeName: text("size_name").default(""),
  extrasJson: text("extras_json").default("[]"),
  quantity: integer("quantity").notNull().default(1),
  unitPricePaisa: integer("unit_price_paisa").notNull(),
  totalPaisa: integer("total_paisa").notNull(),
});

export const admins = sqliteTable("admins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  mustChangePassword: integer("must_change_password").default(0),
  createdAt: text("created_at").notNull(),
});

export const pushSubscriptions = sqliteTable("push_subscriptions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  endpoint: text("endpoint").notNull().unique(),
  subscriptionJson: text("subscription_json").notNull(),
  createdAt: text("created_at").notNull(),
});
