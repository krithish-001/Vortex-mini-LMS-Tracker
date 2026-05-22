import React from 'react';
import CoursePage from './pages/CoursePage';
import ErrorBoundary from './components/ErrorBoundary';
import QueryProvider from './components/QueryProvider';
import { Toaster } from 'sonner';

/**
 * App — root component.
 *
 * ErrorBoundary wraps the entire app so any uncaught runtime error
 * shows a friendly fallback UI instead of a blank white screen.
 */
const App = () => {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <CoursePage />
        <Toaster theme="dark" position="bottom-right" richColors />
      </QueryProvider>
    </ErrorBoundary>
  );
};

export default App;

