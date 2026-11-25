import type { Metadata } from "next";
import BlogPostClient from "./BlogPostClient";
import { getBlogPostBySlug } from "../../../utils/api";
import { STORE } from "../../../utils/site";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    return { title: "Article introuvable", robots: { index: false } };
  }
  const title = post.meta_title || post.title;
  const description = post.meta_description || post.excerpt || `Un article du blog ${STORE.name}.`;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title,
      description,
      url: `/blog/${slug}`,
      type: "article",
      publishedTime: post.published_at || undefined,
      images: post.cover_image ? [{ url: post.cover_image, alt: post.title }] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  return <BlogPostClient slug={slug} />;
}
