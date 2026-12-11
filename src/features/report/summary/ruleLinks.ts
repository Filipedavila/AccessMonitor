import type { TestColor, TestViewItem } from '../types';

export function refWebsite(ref: string): string {
  let result: string;
  if (!/^[A-Za-z]\d+$|^[A-Z]{4}\d+$/.test(ref)) {
    result = refWebsiteACT(ref);
  } else {
    result = refWebsiteTecnique(ref);
  }
  return result;
}

function refWebsiteACT(ref: string): string {
  return 'https://www.w3.org/WAI/standards-guidelines/act/rules/' + ref + '/';
}

function refWebsiteTecnique(ref: string): string {
  let path: string;
  if (ref.startsWith('C')) path = 'css/';
  else if (ref.startsWith('H')) path = 'html/';
  else if (ref.startsWith('A')) path = 'aria/';
  else if (ref.startsWith('S')) path = 'client-side-script/';
  else if (ref.startsWith('G')) path = 'general/';
  else path = 'failures/';
  return 'https://www.w3.org/WAI/WCAG21/Techniques/' + path + ref + '.html';
}

export function testView(
  ele: string,
  txt: string,
  test: string,
  color: TestColor,
  tot: number | string,
  url: string,
): TestViewItem {
  const item: TestViewItem = {
    txt,
    tot: tot ? tot : 0,
  };

  if (ele === 'dtdOld') {
    return item;
  }

  if (ele === 'w3cValidatorErrors') {
    item.html_validator = true;
    item.ele = 'https://validator.w3.org/nu/?doc=' + encodeURIComponent(url);
  } else if (tot || Number(tot) > 0) {
    item.ele = ele;

    if (
      (test === 'aSkip' ||
        test === 'langNo' ||
        test === 'h1' ||
        test === 'titleNo') &&
      color === 'err'
    ) {
      delete item.ele;
    }
  } else if (test === 'aSkipFirst') {
    item.ele = ele;
  }

  if (test === 'ehandBoth' || test === 'ehandler') {
    item.ele = 'ehandBoth';
  }

  return item;
}
