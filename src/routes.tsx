import { createBrowserRouter } from 'react-router-dom';
import PageWrapper from './components/PageWrapper';
import Home from './pages/page';
import Dashboard from './pages/dashboard/page';
import Nutrition from './pages/nutrition/page';
import Workout from './pages/workout/page';
import Pricing from './pages/pricing/page';
import Profile from './pages/profile/page';
import Onboarding from './pages/onboarding/page';
import Auth from './pages/auth/page';
import AuthCallback from './pages/auth/callback/page';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PageWrapper><Home /></PageWrapper>,
  },
  {
    path: '/dashboard',
    element: <PageWrapper><Dashboard /></PageWrapper>,
  },
  {
    path: '/nutrition',
    element: <PageWrapper><Nutrition /></PageWrapper>,
  },
  {
    path: '/workout',
    element: <PageWrapper><Workout /></PageWrapper>,
  },
  {
    path: '/pricing',
    element: <PageWrapper><Pricing /></PageWrapper>,
  },
  {
    path: '/profile',
    element: <PageWrapper><Profile /></PageWrapper>,
  },
  {
    path: '/onboarding',
    element: <PageWrapper><Onboarding /></PageWrapper>,
  },
  {
    path: '/auth',
    element: <Auth />,
  },
  {
    path: '/auth/callback',
    element: <AuthCallback />,
  },
]);
