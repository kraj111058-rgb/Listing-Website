import Image from "next/image";
import type { BlogPostDataWithCategory } from "@/services/blog";

interface BlogDetailHeroImageProps {
  post: BlogPostDataWithCategory;
}

export function BlogDetailHeroImage({ post }: BlogDetailHeroImageProps) {
  return (
    <div className="w-fit max-w-full mx-auto rounded-xl overflow-hidden shadow-xl border border-slate-200/80">
      <Image
        src={post.image}
        alt={post.title}
        width={1200}
        height={675}
        priority
        sizes="(max-width: 1024px) 100vw, 1240px"
        className="w-auto h-auto max-w-full max-h-150 block"
      />
    </div>
  );
}
