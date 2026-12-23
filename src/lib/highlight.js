const KEYWORDS =
  "const let var fn struct enum trait type import pub mut move unsafe comptime if else match for in while loop break continue return is try defer errdefer as self true false end satisfies";
const PRIMITIVES = "[ui](?:8|16|32|64|size)|f(?:16|32|64)|bool|void|never";

const TOKEN = new RegExp(
  [
    String.raw`(?<c>\/\/.*)`,
    String.raw`(?<s>\$?"[^"\n]*")`,
    String.raw`\b(?<k>${KEYWORDS.replaceAll(" ", "|")})\b`,
    String.raw`\b(?<t>${PRIMITIVES}|[A-Z]\w*)\b`,
    String.raw`\b(?<n>\d+(?:\.\d+)?)\b`,
  ].join("|"),
  "g",
);

const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function highlight(source) {
  let html = "";
  let end = 0;
  for (const match of source.matchAll(TOKEN)) {
    const [kind] = Object.entries(match.groups).find(([, text]) => text !== undefined);
    html += `${escape(source.slice(end, match.index))}<span class="${kind}">${escape(match[0])}</span>`;
    end = match.index + match[0].length;
  }
  return html + escape(source.slice(end));
}
