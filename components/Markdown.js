"use client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

const isExternal = (href = "") => /^(https?:)?\/\//i.test(href);

const components = {
  a({ href, children, ...props }) {
    if (isExternal(href)) {
      return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}<span aria-hidden className="ml-0.5 text-xs">↗</span></a>;
    }
    return <a href={href} {...props}>{children}</a>;
  },
  img({ src, alt }) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt || ""} loading="lazy" />;
  },
};

export default function Markdown({ children }) {
  return (
    <article className="prose prose-invert prose-lg">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug, rehypeHighlight]} components={components}>
        {children || ""}
      </ReactMarkdown>
    </article>
  );
}
