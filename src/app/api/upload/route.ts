import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, UPLOAD_TYPES } from "@/lib/uploads";

/**
 * Issues short-lived tokens so the browser can upload photos straight to
 * Vercel Blob (Vercel functions cap request bodies at 4.5 MB).
 * - sell/…     : "Sell my car" photos, anyone may upload
 * - vehicles/… : stock photos, admin only
 */
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const folder = pathname.split("/")[0];
        if (folder === "vehicles") {
          if (!(await isAdmin())) throw new Error("Not authorised");
        } else if (folder !== "sell") {
          throw new Error("Invalid upload path");
        }
        return {
          allowedContentTypes: [...UPLOAD_TYPES],
          maximumSizeInBytes: MAX_UPLOAD_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(json);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
