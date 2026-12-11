import './styles/theme.css';
import './styles/fontStyle.css';
import './styles/main.css';

import '@a12e/accessmonitor-ds/dist/index.css';

import { useEffect } from 'react';
import type { FC } from 'react';

import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import HomePage from './pages/Home/HomePage';
import ReportPage from './pages/Report/ReportPage';
import DetailsPage from './pages/Details/DetailsPage';
import CodePage from './pages/Code/CodePage';
import ErrorPage from './pages/Error/ErrorPage';
import './i18n';
import { pathURL } from './config/paths';

export const App: FC = () => {
  /* Update year in footer until dynamic year is implemented in design system */
  useEffect(() => {
    const footerEl = document.querySelector('footer .ama-typography-body');
    if (footerEl && footerEl.textContent) {
      footerEl.textContent = footerEl.textContent.replace(
        /\b\d{4}\b/,
        new Date().getFullYear().toString(),
      );
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Router
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Layout>
            <Routes>
              <Route path={`${pathURL}`} element={<HomePage />} />

              <Route
                path={`${pathURL}results/:content`}
                element={<ReportPage />}
              />

              <Route
                path={`${pathURL}results/:content/:details`}
                element={<DetailsPage />}
              />

              <Route
                path={`${pathURL}results/:content/code`}
                element={<CodePage />}
              />

              {/* Error fallback route must be last */}
              <Route path={`${pathURL}*`} element={<ErrorPage />} />
            </Routes>
          </Layout>
        </Router>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
