import { useNavigate, useSearchParams as useReactRouterSearchParams, useLocation } from 'react-router-dom';

// Adapter to make React Router compatible with Next.js router API
export function useRouter() {
  const navigate = useNavigate();

  return {
    push: (path: string) => navigate(path),
    replace: (path: string) => navigate(path, { replace: true }),
    back: () => navigate(-1),
  };
}

// Adapter for Next.js useSearchParams
export function useSearchParams() {
  const [searchParams] = useReactRouterSearchParams();

  return {
    get: (key: string) => searchParams.get(key),
    getAll: (key: string) => searchParams.getAll(key),
    has: (key: string) => searchParams.has(key),
    toString: () => searchParams.toString(),
  };
}

// Adapter for Next.js usePathname
export function usePathname() {
  const location = useLocation();
  return location.pathname;
}
