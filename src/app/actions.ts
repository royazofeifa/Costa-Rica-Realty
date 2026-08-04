"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { locales, type Locale } from "@/lib/locales";
import { deleteProperty, saveProperty } from "@/lib/db";
import { createAdminSession, destroyAdminSession, requireAdmin, verifyAdminCredentials } from "@/lib/auth";
import { slugify, type PropertyInput, type PropertyStatus, type PropertyType } from "@/lib/catalog";
import { buildTranslationsFromForm, translateFromSpanish } from "@/lib/translations";
import { uploadPropertyPhotos } from "@/lib/storage";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function number(formData: FormData, key: string) {
  return Number(text(formData, key) || 0);
}

export async function savePropertyAction(formData: FormData) {
  const locale = (text(formData, "locale") || "es") as Locale;
  await requireAdmin(locale);
  const id = number(formData, "id") || undefined;
  const titleEs = text(formData, "title_es") || "Nueva propiedad";
  const slug = text(formData, "slug") || slugify(titleEs);
  const urlImages = text(formData, "images")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const uploadedImages = await uploadPropertyPhotos(
    formData.getAll("photoFiles").filter((item): item is File => item instanceof File),
    slug,
  );
  const images = [...urlImages, ...uploadedImages].slice(0, 10);
  if (urlImages.length + uploadedImages.length > 10) {
    throw new Error("Cada propiedad puede tener maximo 10 fotos.");
  }
  const savedCoverImage = text(formData, "coverImage");
  const coverImage = images.includes(savedCoverImage) ? savedCoverImage : images[0] || "";
  const features = text(formData, "features")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const source = {
    title: titleEs,
    summary: text(formData, "summary_es"),
    description: text(formData, "description_es"),
  };
  const translations = buildTranslationsFromForm(
    source,
    Object.fromEntries(
      locales.map((item) => [
        item,
        {
          title: text(formData, `title_${item}`),
          summary: text(formData, `summary_${item}`),
          description: text(formData, `description_${item}`),
        },
      ]),
    ),
  );

  const property: PropertyInput = {
    id,
    slug,
    province: text(formData, "province"),
    zone: text(formData, "zone"),
    type: text(formData, "type") as PropertyType,
    price: number(formData, "price"),
    currency: "CRC",
    areaM2: number(formData, "areaM2"),
    bedrooms: number(formData, "bedrooms"),
    bathrooms: number(formData, "bathrooms"),
    status: (text(formData, "status") || "active") as PropertyStatus,
    featured: formData.get("featured") === "on",
    coverImage,
    images: images.length ? images : [coverImage].filter(Boolean),
    youtubeUrl: text(formData, "youtubeUrl"),
    features,
    translations,
  };

  await saveProperty(property);
  revalidatePath("/");
  redirect(`/${locale}/admin`);
}

export async function deletePropertyAction(formData: FormData) {
  const id = number(formData, "id");
  const locale = (text(formData, "locale") || "es") as Locale;
  await requireAdmin(locale);
  if (id) await deleteProperty(id);
  revalidatePath("/");
  redirect(`/${locale}/admin`);
}

export async function translateSpanishAction(input: { title: string; summary: string; description: string }) {
  return translateFromSpanish(input);
}

export async function loginAction(formData: FormData) {
  const locale = (text(formData, "locale") || "es") as Locale;
  if (!verifyAdminCredentials(text(formData, "username"), text(formData, "password"))) {
    redirect(`/${locale}/admin/login?error=1`);
  }
  await createAdminSession();
  redirect(`/${locale}/admin`);
}

export async function logoutAction(formData: FormData) {
  const locale = (text(formData, "locale") || "es") as Locale;
  await destroyAdminSession();
  redirect(`/${locale}/admin/login`);
}
