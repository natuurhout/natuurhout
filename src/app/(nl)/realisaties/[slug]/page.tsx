import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ProjectLayout from "@/components/ProjectLayout";
import { breadcrumbStructuredData } from "@/lib/seo";
import { getNewProject, NEW_PROJECTS, newProjectHref, newProjectProducts, newRealisaties } from "@/lib/realisaties";

/*
 * A customer project added after the WordPress site (src/lib/realisaties.ts):
 * text and Natuurhout's own photos. New URLs, not in the WordPress inventory.
 */

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return NEW_PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getNewProject((await params).slug);
  if (!project) return {};
  const canonical = `https://www.natuurhout.be/realisaties/${project.slug}/`;
  return {
    title: `${project.title} | Natuurhout`,
    description: project.summary,
    alternates: { canonical },
    openGraph: {
      title: `${project.title} | Natuurhout`,
      description: project.summary,
      url: canonical,
      locale: "nl_BE",
      type: "article",
      images: [{ url: project.photos[0].src, width: project.photos[0].width, height: project.photos[0].height }],
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const project = getNewProject((await params).slug);
  if (!project) notFound();
  return (
    <>
    <JsonLd
      data={breadcrumbStructuredData([
        { name: "Home", path: "/" },
        { name: "Realisaties", path: "/onze-realisaties/" },
        { name: project.title, path: newProjectHref(project) },
      ])}
    />
    {project.video && (
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: project.title,
          description: project.video.title,
          thumbnailUrl: `https://www.natuurhout.be${project.video.poster}`,
          contentUrl: `https://www.natuurhout.be${project.video.src}`,
          uploadDate: project.video.uploadDate,
          duration: `PT${project.video.seconds}S`,
        }}
      />
    )}
    <ProjectLayout
      title={project.title}
      description={project.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      products={newProjectProducts(project)}
      photos={project.photos}
      more={newRealisaties().filter((item) => item.href !== newProjectHref(project)).slice(0, 6)}
      video={project.video}
    />
    </>
  );
}
