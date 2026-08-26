import type { ParseLimits } from "./model";

export type XmlAttribute = Readonly<{ name: string; value: string }>;

export type XmlElement = Readonly<{
  name: string;
  attributes: readonly XmlAttribute[];
  children: readonly XmlElement[];
  text: string;
  rawXml: string;
}>;

const XML_NAME = /^[A-Za-z_][\w:.-]*/;

function decodeXml(value: string): string {
  const namedEntity = /&([A-Za-z_][\w:.-]*);/.exec(value);
  if (namedEntity && !["amp", "lt", "gt", "quot", "apos"].includes(namedEntity[1]!)) {
    throw new Error(`XML parse error: unknown entity &${namedEntity[1]};`);
  }
  if (/&(?!#x[\da-f]+;|#\d+;|amp;|lt;|gt;|quot;|apos;)/i.test(value)) {
    throw new Error("XML parse error: unescaped or invalid ampersand");
  }
  return value.replace(/&([^;\s]+);/g, (entity) => {
    if (entity === "&amp;") return "&";
    if (entity === "&lt;") return "<";
    if (entity === "&gt;") return ">";
    if (entity === "&quot;") return '"';
    if (entity === "&apos;") return "'";
    const hex = /^&#x([\da-f]+);$/i.exec(entity);
    const decimal = /^&#(\d+);$/.exec(entity);
    const codePoint = hex
      ? Number.parseInt(hex[1]!, 16)
      : decimal
        ? Number.parseInt(decimal[1]!, 10)
        : Number.NaN;
    if (Number.isSafeInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff) {
      return String.fromCodePoint(codePoint);
    }
    throw new Error(`XML parse error: unknown or invalid entity ${entity}`);
  });
}

export function xmlAttributes(element: XmlElement): Record<string, string> {
  return Object.fromEntries(element.attributes.map(({ name, value }) => [name, value]));
}

export function getXmlAttribute(element: XmlElement, name: string): string | undefined {
  const normalized = name.toLowerCase();
  return element.attributes.find((attribute) => attribute.name.toLowerCase() === normalized)?.value;
}

export function parseXmlDocument(xml: string, limits: ParseLimits): XmlElement {
  let cursor = 0;
  let elementCount = 0;

  function fail(message: string): never {
    throw new Error(`XML parse error at ${cursor}: ${message}`);
  }

  function skipWhitespace(): void {
    while (/\s/.test(xml[cursor] ?? "")) cursor += 1;
  }

  function skipMisc(): void {
    while (true) {
      skipWhitespace();
      if (xml.startsWith("<?", cursor)) {
        const end = xml.indexOf("?>", cursor + 2);
        if (end < 0) fail("unterminated processing instruction");
        cursor = end + 2;
        continue;
      }
      if (xml.startsWith("<!--", cursor)) {
        const end = xml.indexOf("-->", cursor + 4);
        if (end < 0) fail("unterminated comment");
        cursor = end + 3;
        continue;
      }
      break;
    }
  }

  function parseName(): string {
    const match = XML_NAME.exec(xml.slice(cursor));
    if (!match) fail("expected XML name");
    cursor += match[0].length;
    return match[0];
  }

  function parseElement(depth = 0): XmlElement {
    if (depth > 256) fail("maximum nesting depth 256 exceeded");
    const start = cursor;
    if (xml[cursor] !== "<" || xml.startsWith("</", cursor)) fail("expected opening tag");
    cursor += 1;
    const name = parseName();
    const attributes: XmlAttribute[] = [];

    while (true) {
      skipWhitespace();
      if (xml.startsWith("/>", cursor)) {
        cursor += 2;
        elementCount += 1;
        if (elementCount > limits.maxElements)
          fail(`too many elements (max ${limits.maxElements})`);
        return { name, attributes, children: [], text: "", rawXml: xml.slice(start, cursor) };
      }
      if (xml[cursor] === ">") {
        cursor += 1;
        break;
      }
      const attributeName = parseName();
      if (attributes.some((attribute) => attribute.name === attributeName))
        fail(`duplicate attribute ${attributeName}`);
      skipWhitespace();
      if (xml[cursor] !== "=") fail(`expected = after ${attributeName}`);
      cursor += 1;
      skipWhitespace();
      const quote = xml[cursor];
      if (quote !== '"' && quote !== "'") fail(`expected quoted value for ${attributeName}`);
      cursor += 1;
      const end = xml.indexOf(quote, cursor);
      if (end < 0) fail(`unterminated value for ${attributeName}`);
      if (xml.slice(cursor, end).includes("<"))
        fail(`< is not allowed in attribute ${attributeName}`);
      attributes.push({ name: attributeName, value: decodeXml(xml.slice(cursor, end)) });
      cursor = end + 1;
    }

    const children: XmlElement[] = [];
    let text = "";
    while (cursor < xml.length) {
      if (xml.startsWith(`</`, cursor)) {
        cursor += 2;
        const closingName = parseName();
        skipWhitespace();
        if (xml[cursor] !== ">") fail("expected > on closing tag");
        cursor += 1;
        if (closingName !== name) fail(`closing tag ${closingName} does not match ${name}`);
        elementCount += 1;
        if (elementCount > limits.maxElements)
          fail(`too many elements (max ${limits.maxElements})`);
        return {
          name,
          attributes,
          children,
          text,
          rawXml: xml.slice(start, cursor),
        };
      }
      if (xml.startsWith("<!--", cursor)) {
        const end = xml.indexOf("-->", cursor + 4);
        if (end < 0) fail("unterminated comment");
        cursor = end + 3;
      } else if (xml.startsWith("<![CDATA[", cursor)) {
        const end = xml.indexOf("]]>", cursor + 9);
        if (end < 0) fail("unterminated CDATA");
        text += xml.slice(cursor + 9, end);
        cursor = end + 3;
      } else if (xml.startsWith("<?", cursor)) {
        const end = xml.indexOf("?>", cursor + 2);
        if (end < 0) fail("unterminated processing instruction");
        cursor = end + 2;
      } else if (xml[cursor] === "<") {
        children.push(parseElement(depth + 1));
      } else {
        const next = xml.indexOf("<", cursor);
        if (next < 0) fail(`unterminated element ${name}`);
        text += decodeXml(xml.slice(cursor, next));
        cursor = next;
      }
    }
    fail(`unterminated element ${name}`);
  }

  skipMisc();
  const root = parseElement();
  skipMisc();
  if (cursor !== xml.length) fail("content after root element");
  return root;
}
