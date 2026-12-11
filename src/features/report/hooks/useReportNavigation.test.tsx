import type { JSX, ReactNode } from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { useReportNavigation } from './useReportNavigation';

const SUBMITTED = { contentHtml: '<p>submitted</p>' };

/** Renders the hook on the report of some pasted HTML. */
function renderOnHtmlReport(state: object) {
  const wrapper = ({ children }: { children: ReactNode }): JSX.Element => (
    <MemoryRouter initialEntries={[{ pathname: '/results/html', state }]}>
      <Routes>
        <Route path="/results/:content/*" element={children} />
      </Routes>
    </MemoryRouter>
  );

  return renderHook(
    () => ({
      navigation: useReportNavigation(),
      location: useLocation(),
    }),
    { wrapper },
  );
}

afterEach(cleanup);

describe('useReportNavigation with HTML input', () => {
  it('opens a rule with the submitted HTML, not the evaluated snapshot', () => {
    const { result } = renderOnHtmlReport(SUBMITTED);

    act(() => result.current.navigation.openRule('some_rule'));

    expect(result.current.location.state).toEqual(SUBMITTED);
  });

  it('keeps the uploaded file when opening a rule', () => {
    const file = new File(['<p>x</p>'], 'page.html');
    const { result } = renderOnHtmlReport({ file });

    act(() => result.current.navigation.openRule('some_rule'));

    expect(result.current.location.state).toEqual({ file });
  });

  it('keeps the submitted HTML when going back to the report', () => {
    const { result } = renderOnHtmlReport(SUBMITTED);

    act(() => result.current.navigation.goBack());

    expect(result.current.location.pathname).toBe('/results/html');
    expect(result.current.location.state).toEqual(SUBMITTED);
  });
});
