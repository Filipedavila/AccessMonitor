import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
} from 'react';
import { useTranslation } from 'react-i18next';

/** Height until the frame reports the size of its content. */
const INITIAL_HEIGHT_PX = 40;

// No script, form, plugin or request except images can come out of the frame.
const FRAME_POLICY = [
  "default-src 'none'",
  'img-src * data:',
  "style-src 'unsafe-inline'",
].join('; ');

// The frame is sized to its content, so a scrollbar only shows when something
// really overflows: text wraps and nothing is wider than the column.
const FRAME_STYLE = [
  'body{margin:0;overflow-wrap:anywhere}',
  '*{max-width:100%;box-sizing:border-box}',
  'pre{white-space:pre-wrap}',
  'img{height:auto}',
  'title{display:flex}',
].join('');

const isAbsoluteUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return url.startsWith('//');
  }
};

const extractDomain = (url: string | undefined): string => {
  if (!url) return '';

  try {
    const urlObj = new URL(url);
    return urlObj.origin;
  } catch {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url.split('/').slice(0, 3).join('/');
    }
    return `https://${url}`;
  }
};

/** Makes relative image addresses point at the evaluated page. */
function resolveImageSources(
  htmlCode: string,
  pageUrl: string | undefined,
): string {
  // DOMParser builds an inert document: nothing loads and nothing runs.
  const { body } = new DOMParser().parseFromString(
    `<!DOCTYPE html><body>${htmlCode}`,
    'text/html',
  );
  const origin = extractDomain(pageUrl);

  body.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src');
    if (!src?.trim() || isAbsoluteUrl(src)) return;

    img.setAttribute(
      'src',
      src.startsWith('/')
        ? origin + src
        : `${origin}/${src.replace(/^\.\//, '')}`,
    );
  });

  return body.innerHTML;
}

function buildPreviewDocument(
  htmlCode: string,
  pageUrl: string | undefined,
): string {
  return [
    '<!DOCTYPE html><html><head>',
    `<meta http-equiv="Content-Security-Policy" content="${FRAME_POLICY}">`,
    '<base target="_blank">',
    `<style>${FRAME_STYLE}</style>`,
    '</head><body>',
    resolveImageSources(htmlCode, pageUrl),
    '</body></html>',
  ].join('');
}

interface ElementPreviewProps {
  htmlCode: string;
  pageUrl: string | undefined;
}

/** Shows the offending element, isolated from the application. */
export function ElementPreview({
  htmlCode,
  pageUrl,
}: ElementPreviewProps): JSX.Element {
  const { t } = useTranslation();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(INITIAL_HEIGHT_PX);
  const srcDoc = useMemo(
    () => buildPreviewDocument(htmlCode, pageUrl),
    [htmlCode, pageUrl],
  );

  // Same-origin only so we can read the size and copy the font: with scripts
  // disabled the frame content cannot use that access.
  const fitToContent = useCallback((): void => {
    // The root element also counts margins that escape the body.
    const root = frameRef.current?.contentDocument?.documentElement;
    if (root) setHeight(Math.ceil(root.getBoundingClientRect().height));
  }, []);

  const matchSurroundings = (): void => {
    const frame = frameRef.current;
    if (!frame?.contentDocument) return;

    const { fontFamily, fontSize, color } = getComputedStyle(frame);
    Object.assign(frame.contentDocument.body.style, {
      fontFamily,
      fontSize,
      color,
    });
    fitToContent();
  };

  // A narrower window wraps the content onto more lines.
  useEffect(() => {
    window.addEventListener('resize', fitToContent);
    return () => window.removeEventListener('resize', fitToContent);
  }, [fitToContent]);

  return (
    <iframe
      ref={frameRef}
      title={t('ELEMENT_RESULTS.result.content')}
      sandbox="allow-same-origin"
      srcDoc={srcDoc}
      onLoad={matchSurroundings}
      style={{ width: '100%', height, border: 0 }}
    />
  );
}
