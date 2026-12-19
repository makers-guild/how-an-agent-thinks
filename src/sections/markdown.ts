// [A] Just enough "markdown" for the chatbot's answer: paragraphs and ``` code fences.

export type MdBlock = { kind: 'p'; text: string } | { kind: 'code'; lang: string; code: string }

export function parseMarkdown(src: string): MdBlock[] {
  const out: MdBlock[] = []
  const parts = src.split(/^```(\w*)\n([\s\S]*?)^```\s*$/m)
  // split() with two capture groups yields: text, lang, code, text, lang, code, text...
  for (let i = 0; i < parts.length; i += 3) {
    for (const para of parts[i].split(/\n\s*\n/)) {
      const text = para.trim()
      if (text) out.push({ kind: 'p', text })
    }
    if (i + 2 < parts.length)
      out.push({ kind: 'code', lang: parts[i + 1], code: parts[i + 2].replace(/\n$/, '') })
  }
  return out
}
