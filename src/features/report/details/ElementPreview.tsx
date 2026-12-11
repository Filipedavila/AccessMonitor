import type { JSX } from 'react';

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

const processImageSources = (
  htmlString: string | undefined,
  domainUrl: string | undefined,
): string | undefined => {
  if (!htmlString) return htmlString;

  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlString;

  const imgTags = tempDiv.querySelectorAll('img');

  imgTags.forEach((img) => {
    const src = img.getAttribute('src');

    if (!src || !src.trim() || isAbsoluteUrl(src)) {
      return;
    }

    const currentOrigin = extractDomain(domainUrl);

    const newSrc = src.startsWith('/')
      ? currentOrigin + src
      : currentOrigin + '/' + src.replace(/^\.\//, '');

    img.setAttribute('src', newSrc);
  });

  return tempDiv.innerHTML;
};

const renderHTML = (
  htmlString: string | undefined,
  domainUrl: string | undefined,
): { __html: string } => {
  const processedHtml = processImageSources(htmlString, domainUrl);
  return { __html: processedHtml ?? '' };
};

interface ElementPreviewProps {
  htmlCode: string;
  pageUrl: string | undefined;
}

/** Renders the offending element so the user can recognise it. */
export function ElementPreview({
  htmlCode,
  pageUrl,
}: ElementPreviewProps): JSX.Element {
  // Known XSS: third-party markup, fix tracked as P1 in TODO-validacao.md.
  return (
    <div
      className="big-width"
      dangerouslySetInnerHTML={renderHTML(htmlCode, pageUrl)}
    />
  );
}
