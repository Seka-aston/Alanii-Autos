import Image from "next/image";
import { deleteVideo } from "@/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { youtubeThumb } from "@/lib/youtube";
import { AddVideoForm } from "./AddVideoForm";

export default async function AdminVideos() {
  await requireAdmin();
  const videos = await db.video.findMany({ orderBy: { publishedAt: "desc" } });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl">Videos</h1>
      <AddVideoForm />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((v) => (
          <div key={v.id} className="card overflow-hidden">
            <div className="relative aspect-video"><Image src={youtubeThumb(v.youtubeId)} alt="" fill className="object-cover" sizes="33vw" /></div>
            <div className="flex items-start justify-between gap-2 p-3">
              <a href={`/en/videos/${v.slug}`} target="_blank" className="font-semibold hover:underline">{v.title}</a>
              <form action={deleteVideo}>
                <input type="hidden" name="id" value={v.id} />
                <button className="text-sm text-red-700 underline">Delete</button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
