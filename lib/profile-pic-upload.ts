import { upload } from "@vercel/blob/client";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_DIMENSION = 512;

export async function uploadProfilePicture(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Please choose a JPEG, PNG, or WebP image.");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Please choose an image smaller than 10 MB.");
  }

  const bitmap = await createImageBitmap(file);
  let image: Blob | null;
  try {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to process the image.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    image = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
  } finally {
    bitmap.close();
  }
  if (!image) throw new Error("Unable to process the image.");
  const result = await upload("profile_pics/pic.jpg", image, {
    access: "public",
    handleUploadUrl: "/api/profile-pic",
    contentType: "image/jpeg",
  });
  return result.url;
}
