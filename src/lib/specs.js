import { Marked, Renderer } from "marked";
import config from "../specs.json" with { type: "json" };

const RAW = `https://raw.githubusercontent.com/ernlang/ern/${config.commit}/specs/`;
const BLOB = `https://github.com/ernlang/ern/blob/${config.commit}/specs/`;

export const shortCommit = config.commit.slice(0, 7);

export function parseHeading(text) {
  const part = text.match(/^([IVX]+)\. (.+)$/);
  if (part) return { id: `part-${part[1].toLowerCase()}`, number: part[1], title: part[2] };

  const clause = text.match(/^(C?)(\d+(?:\.\d+)?)\.? (?:— )?(.+)$/);
  if (clause) {
    const [, prefix, digits, title] = clause;
    const id = (prefix ? "c" : "s") + digits.replace(".", "-");
    return { id, number: prefix + digits, title };
  }

  const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return { id, number: "", title: text };
}

export function parseEdition(markdown) {
  const version = markdown.match(/^# .+ (v[\d.]+)$/m)?.[1];
  const statement = markdown.match(/^\*\*((?:Edition|Status).+)\*\*$/m)?.[1];
  const date = statement?.match(/[A-Z][a-z]+ \d{1,2}, \d{4}/)?.[0];
  const status = statement?.match(/Status: ([A-Za-z ]+?)(?:\.| —)/)?.[1];
  if (!version || !date || !status) throw new Error("Cannot read the edition of a specification");
  return { version, statement, date, status: status[0].toUpperCase() + status.slice(1) };
}

function linkReferences(html, slug, anchors) {
  const link = (text, target, number) => {
    const ids = [number.replace(".", "-"), number.split(".")[0]];
    const id = ids.find((candidate) => anchors[target]?.has(candidate));
    if (!id) return text;
    return `<a href="${target === slug ? "" : `/specs/${target}/`}#${id}">${text}</a>`;
  };

  if (slug === "concurrency-model") {
    return html
      .replace(/Spec 1 §(\d+(?:\.\d+)?)/g, (text, n) => link(text, "memory-model", `s${n}`))
      .replace(/\bC(\d+(?:\.\d+)?)\b/g, (text, n) => link(text, slug, `c${n}`));
  }
  if (slug === "memory-model") {
    return html.replace(/(Charter(?: v0)? )?(?<!§)§(\d+(?:\.\d+)?)/g, (text, charter, n) =>
      link(text, charter ? "charter" : slug, `s${n}`),
    );
  }
  return html;
}

export function collectAnchors(markdown) {
  const headings = new Marked().lexer(markdown).filter((token) => token.type === "heading");
  return new Set(headings.map((token) => parseHeading(token.text).id));
}

export function render(markdown, slug, anchors) {
  const toc = [];
  let inHeading = false;
  const marked = new Marked({
    renderer: {
      heading({ tokens, text, depth }) {
        const { id, number, title } = parseHeading(text);
        const [first, ...rest] = tokens;
        const label = first.text.slice(text.length - title.length);
        inHeading = true;
        const html = this.parser.parseInline([{ ...first, text: label, escaped: false }, ...rest]);
        inHeading = false;

        const isPart = depth === 1;
        const part = toc.at(-1)?.isPart ? toc.at(-1) : null;
        if (isPart) toc.push({ id, number, html, isPart, children: [] });
        else if (depth === 2) (part ? part.children : toc).push({ id, number, html });

        const tag = isPart ? "h2" : `h${depth}`;
        const anchor = number && `<a class="number" href="#${id}">${number}</a> `;
        return `<${tag} id="${id}"${isPart ? ' class="part"' : ""}>${anchor}<span>${html}</span></${tag}>\n`;
      },
      table(token) {
        return `<div class="table">${Renderer.prototype.table.call(this, token)}</div>\n`;
      },
      text(token) {
        if (token.tokens) return this.parser.parseInline(token.tokens);
        const html = token.escaped ? token.text : escapeHtml(token.text);
        return inHeading ? html : linkReferences(html, slug, anchors);
      },
    },
  });
  return { html: marked.parse(markdown), toc };
}

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

async function fetchMarkdown(file) {
  const response = await fetch(RAW + file);
  if (!response.ok) throw new Error(`${RAW + file} answered ${response.status}`);
  return response.text();
}

let loaded;

export function loadSpecs() {
  loaded ??= (async () => {
    const sources = await Promise.all(config.documents.map(({ file }) => fetchMarkdown(file)));
    const anchors = Object.fromEntries(
      config.documents.map(({ slug }, i) => [slug, collectAnchors(sources[i])]),
    );
    return config.documents.map((document, i) => {
      const edition = parseEdition(sources[i]);
      const body = sources[i].replace(/^# .+$/m, "").replace(`**${edition.statement}**`, "");
      return { ...document, ...edition, ...render(body, document.slug, anchors), source: BLOB + document.file };
    });
  })();
  return loaded;
}
