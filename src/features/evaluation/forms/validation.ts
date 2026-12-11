import { MAX_FILE_BYTES } from '@/config/api';

export function validateURL(url: string): boolean {
  try {
    const newUrl = new URL(url);
    const hostname = newUrl.hostname;
    const wwwIndex = hostname.indexOf('www.');

    if (wwwIndex !== -1) {
      if (hostname.indexOf('.', wwwIndex + 4) === -1) {
        return false;
      }
    }

    const dotIndex = hostname.lastIndexOf('.');
    const lastChar = hostname.charAt(hostname.length - 1);
    if (
      dotIndex === -1 ||
      dotIndex === hostname.length - 1 ||
      !lastChar.match(/[a-zA-Z]/)
    ) {
      return false;
    }

    return (
      (newUrl.protocol === 'http:' || newUrl.protocol === 'https:') &&
      hostname.includes('.')
    );
  } catch {
    return false;
  }
}

export type HtmlFileProblem = 'type' | 'size';

// Early feedback only: the API validates the upload again.
export function findHtmlFileProblem(file: File): HtmlFileProblem | null {
  if (!/\.html?$/i.test(file.name)) return 'type';
  if (file.size === 0 || file.size > MAX_FILE_BYTES) return 'size';
  return null;
}
