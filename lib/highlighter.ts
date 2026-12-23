import { createHighlighter } from "shiki";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

const highlighterPromise = createHighlighter({
  themes: ["github-dark-dimmed", "github-light"],
  langs: ["ts", "tsx", "js", "jsx", "json", "css", "html", "md", "mdx", "bash", "go", "python"],
  engine: createJavaScriptRegexEngine(),
});

export function getHighlighter() {
  return highlighterPromise;
}
