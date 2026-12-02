import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import LandingPage from '../pages/LandingPage';
import DashboardPage from '../pages/DashboardPage';
import AlertsPage from '../pages/AlertsPage';
import AppsPage from '../pages/AppsPage';
import CollectionPage from '../pages/CollectionPage';
import ReviewsPage from '../pages/ReviewsPage';
import AnalysisPage from '../pages/AnalysisPage';
import ReportsPage from '../pages/ReportsPage';
import SettingsPage from '../pages/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />
  },
  {
    element: <AppLayout />,
    children: [
      {
        path: '/dashboard',
        element: <DashboardPage />
      },
      {
        path: '/alerts',
        element: <AlertsPage />
      },
      {
        path: '/apps',
        element: <AppsPage />
      },
      {
        path: '/collection',
        element: <CollectionPage />
      },
      {
        path: '/reviews',
        element: <ReviewsPage />
      },
      {
        path: '/analysis',
        element: <AnalysisPage />
      },
      {
        path: '/reports',
        element: <ReportsPage />
      },
      {
        path: '/settings',
        element: <SettingsPage />
      }
    ]
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />
  }
]);
