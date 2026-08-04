import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const maxPhotoBytes = 8 * 1024 * 1024;
const bucket = process.env.SUPABASE_STORAGE_BUCKET || "property-photos";

function getStorageClient() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
}

function extensionFor(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) return fromName;
  return file.type.split("/")[1] || "jpg";
}

export async function uploadPropertyPhotos(files: File[], slug: string) {
  const validFiles = files.filter((file) => file.size > 0);
  if (!validFiles.length) return [];

  const supabase = getStorageClient();
  if (!supabase) {
    throw new Error("Para subir fotos necesitas configurar SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.");
  }

  const urls: string[] = [];
  for (const file of validFiles) {
    if (!file.type.startsWith("image/")) {
      throw new Error("Solo se pueden subir archivos de imagen.");
    }
    if (file.size > maxPhotoBytes) {
      throw new Error("Cada foto debe pesar 8 MB o menos.");
    }

    const bytes = await file.arrayBuffer();
    const path = `${slug}/${randomUUID()}.${extensionFor(file)}`;
    const { error } = await supabase.storage.from(bucket).upload(path, bytes, {
      contentType: file.type,
      upsert: false,
    });
    if (error) throw new Error(error.message);

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    urls.push(data.publicUrl);
  }

  return urls;
}
