import { z } from "zod";
import { ORDER_STATUSES } from "@/types";

export const colorSchema = z.object({
  name: z.string().trim().min(1, "Colour name is required").max(40),
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid colour").default("#cccccc"),
  images: z.array(z.string().url().max(500)).max(10).default([]),
});

export const productInputSchema = z
  .object({
    productCode: z
      .string()
      .trim()
      .max(30)
      .regex(/^[A-Za-z0-9-]*$/, "Product ID may only contain letters, numbers and dashes")
      .optional(),
    name: z.string().trim().min(2, "Name is required").max(140),
    description: z.string().trim().max(5000).default(""),
    categoryId: z.number().int().positive().nullable().default(null),
    originalPrice: z.number().int("Use whole naira").positive("Price must be greater than 0").max(100_000_000),
    discountPrice: z.number().int().positive().max(100_000_000).nullable().default(null),
    stock: z.number().int().min(0).max(100_000),
    sizes: z.array(z.string().trim().min(1).max(20)).max(40).default([]),
    colors: z.array(colorSchema).max(20).default([]),
    images: z.array(z.string().url().max(500)).max(12).default([]),
    isFeatured: z.boolean().default(false),
    isActive: z.boolean().default(true),
  })
  .refine((v) => v.discountPrice == null || v.discountPrice < v.originalPrice, {
    path: ["discountPrice"],
    message: "Discounted price must be lower than the original price",
  });
export type ProductInput = z.output<typeof productInputSchema>;

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(60),
  parentId: z.number().int().positive().nullable().default(null),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});
export type CategoryInput = z.output<typeof categoryInputSchema>;

export const settingsSchema = z.object({
  storeName: z.string().trim().min(1, "Store name is required").max(80),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "Invalid email address"),
  whatsappNumber: z
    .string()
    .trim()
    .min(7, "Enter a valid WhatsApp number")
    .max(20)
    .regex(/^[0-9+\s()-]+$/, "Digits only"),
  bankName: z.string().trim().max(80),
  accountName: z.string().trim().max(120),
  accountNumber: z.string().trim().max(30).regex(/^[0-9\s-]*$/, "Digits only"),
  pickupAddress: z.string().trim().max(300),
  deliveryFee: z.number().int().min(0).max(1_000_000),
  deliveryCoverage: z.string().trim().max(200),
  announcement: z.string().trim().max(300),
  announcementEnabled: z.boolean(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(1).max(200),
});

export const orderInputSchema = z
  .object({
    customerName: z.string().trim().min(2, "Enter your name").max(100),
    phone: z
      .string()
      .trim()
      .min(7, "Enter a valid phone number")
      .max(20)
      .regex(/^[0-9+\-\s()]+$/, "Enter a valid phone number"),
    deliveryMethod: z.enum(["delivery", "pickup"]),
    address: z.string().trim().max(300).default(""),
    note: z.string().trim().max(500).default(""),
    items: z
      .array(
        z.object({
          productId: z.string().uuid(),
          color: z.string().trim().max(40).nullable().default(null),
          size: z.string().trim().max(20).nullable().default(null),
          quantity: z.number().int().min(1).max(50),
        }),
      )
      .min(1, "Your cart is empty")
      .max(30),
  })
  .superRefine((v, ctx) => {
    if (v.deliveryMethod === "delivery" && v.address.length < 5) {
      ctx.addIssue({ code: "custom", path: ["address"], message: "Enter your delivery address" });
    }
  });
export type OrderInput = z.output<typeof orderInputSchema>;

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });
