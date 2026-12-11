import { describe, expect, it } from 'vitest';
import { MAX_FILE_BYTES } from '@/config/api';
import { findHtmlFileProblem, validateURL } from './validation';

const fileOf = (name: string, size = 1): File =>
  new File([new Uint8Array(size)], name);

describe('validateURL', () => {
  it.each(['http://site.pt', 'https://www.site.pt/page?q=1'])(
    'accepts %s',
    (url) => expect(validateURL(url)).toBe(true),
  );

  it.each([
    '',
    'site.pt',
    'ftp://site.pt',
    'http://localhost',
    'http://www.site',
    'http://10.0.0.1',
    'javascript:alert(1)',
  ])('rejects "%s"', (url) => expect(validateURL(url)).toBe(false));
});

describe('findHtmlFileProblem', () => {
  it.each(['page.html', 'PAGE.HTM'])('accepts %s', (name) => {
    expect(findHtmlFileProblem(fileOf(name))).toBeNull();
  });

  it('rejects other extensions', () => {
    expect(findHtmlFileProblem(fileOf('page.txt'))).toBe('type');
  });

  it('rejects empty and oversized files', () => {
    expect(findHtmlFileProblem(fileOf('page.html', 0))).toBe('size');
    expect(findHtmlFileProblem(fileOf('page.html', MAX_FILE_BYTES + 1))).toBe(
      'size',
    );
  });
});
