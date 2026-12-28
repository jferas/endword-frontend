import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";

export async function POST(request: Request): Promise<Response> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ error: "Profile picture uploads are not configured." }, { status: 503 });
  }

  try {
    const body = (await request.json()) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (pathname !== "profile_pics/pic.jpg") {
          throw new Error("Invalid upload path.");
        }
        return {
          allowedContentTypes: ["image/jpeg"],
          maximumSizeInBytes: 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    return Response.json(result);
  } catch (error) {
    console.error("Profile picture upload failed", error);
    return Response.json({ error: "Unable to upload profile picture." }, { status: 400 });
  }
}
