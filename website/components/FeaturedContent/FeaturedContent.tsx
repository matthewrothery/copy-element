import Link from "next/link";
import { Carousel } from "@/components/Carousel";
import { SectionHeading } from "@/components/SectionHeading";
import "./FeaturedContent.css";

export type FeaturedContentItem = {
  href: string;
  title: string;
  excerpt: string;
  image: string;
  type: "blog" | "guide";
};

type FeaturedContentProps = {
  items: FeaturedContentItem[];
};

export function FeaturedContent({ items }: FeaturedContentProps): React.ReactElement {
  return (
    <>
      <SectionHeading
        title="Guides and articles"
        subtitle="Practical resources on capturing UI, vibe coding, and building with AI tools."
      />
      <Carousel ariaLabel="Featured guides and articles" snap showProgress>
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="featured-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.image} alt="" className="featured-card__image" loading="lazy" />
            <div className="featured-card__body">
              <span className="featured-card__type">
                {item.type === "blog" ? "Article" : "Guide"}
              </span>
              <p className="featured-card__title">{item.title}</p>
              <p className="featured-card__excerpt">{item.excerpt}</p>
            </div>
          </Link>
        ))}
      </Carousel>
    </>
  );
}
