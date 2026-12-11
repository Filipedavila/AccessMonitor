import type { JSX } from 'react';

export function SourceCode({
  code,
}: {
  code: string | undefined;
}): JSX.Element {
  return (
    <section className="html_code">
      <pre tabIndex={0}>{code || `<></>`}</pre>
    </section>
  );
}
