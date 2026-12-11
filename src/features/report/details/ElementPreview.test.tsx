import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ElementPreview } from './ElementPreview';

// Markup as it could come from a hostile evaluated page
const PAYLOADS = [
  '<img src="x" onerror="alert(1)">',
  '<svg onload="alert(1)"></svg>',
  '<a href="javascript:alert(1)">link</a>',
  '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
  '<form action="javascript:alert(1)"><button>ok</button></form>',
];

const EXECUTABLE_MARKUP = /\son\w+\s*=|javascript:|<script/i;

/** Anything in our document that could run code with our origin. */
function findExecutableContent(root: Element): string[] {
  return Array.from(root.querySelectorAll('*'))
    .filter((element) => {
      // A sandboxed frame is safe as long as scripts stay disabled
      if (element.tagName === 'IFRAME') {
        const sandbox = element.getAttribute('sandbox');
        return sandbox === null || sandbox.includes('allow-scripts');
      }
      return (
        element.tagName === 'SCRIPT' ||
        Array.from(element.attributes).some(
          ({ name, value }) =>
            name.startsWith('on') || /^\s*javascript:/i.test(value),
        )
      );
    })
    .map((element) => element.outerHTML);
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('ElementPreview against XSS', () => {
  it.each(PAYLOADS)('does not render executable content: %s', (htmlCode) => {
    const { container } = render(
      <ElementPreview htmlCode={htmlCode} pageUrl="https://site.pt" />,
    );

    expect(findExecutableContent(container)).toEqual([]);
  });

  // Browsers fire handlers even on detached elements of the live document
  it('does not parse the markup in the live document', () => {
    const parsedHere: string[] = [];
    const { set } = Object.getOwnPropertyDescriptor(
      Element.prototype,
      'innerHTML',
    )!;
    vi.spyOn(Element.prototype, 'innerHTML', 'set').mockImplementation(
      function (this: Element, markup: string) {
        if (this.ownerDocument === document && EXECUTABLE_MARKUP.test(markup)) {
          parsedHere.push(markup);
        }
        set!.call(this, markup);
      },
    );

    render(<ElementPreview htmlCode={PAYLOADS[0]!} pageUrl={undefined} />);

    expect(parsedHere).toEqual([]);
  });
});
