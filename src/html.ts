// A tiny HTML template helper. Plain strings are escaped, nested html`` is not.

export class Html {
  readonly value: string;
  constructor(value: string) {
    this.value = value;
  }
}

export type Child = Html | string | number | false | null | undefined | readonly Child[];

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

function render(child: Child): string {
  if (child === false || child === null || child === undefined) return '';
  if (child instanceof Html) return child.value;
  if (typeof child === 'string') return child.replace(/[&<>"]/g, (c) => ESCAPES[c] ?? c);
  if (typeof child === 'number') return String(child);
  return child.map(render).join('');
}

export function html(strings: TemplateStringsArray, ...children: Child[]): Html {
  return new Html(strings.reduce((out, part, i) => out + render(children[i - 1]) + part));
}
