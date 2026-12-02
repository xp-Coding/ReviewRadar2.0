import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { ThemeProvider } from '../hooks/useTheme';
import { WorkspaceProvider } from '../hooks/useWorkspace';

export default function App() {
  return (
    <WorkspaceProvider>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </WorkspaceProvider>
  );
}
