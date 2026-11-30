import { Navigate, Route, Routes } from 'react-router';
import { ROUTES } from './routes';
import { SiteLayout } from './SiteLayout';

export function App() {
  return (
    <Routes>
      {/* The studio's earlier address (production servers redirect it with a 301 as well). */}
      <Route path="/studio" element={<Navigate to="/blogs/login" replace />} />
      <Route element={<SiteLayout />}>
        {ROUTES.map(({ id, path, Component }) =>
          path === '/' ? <Route key={id} index element={<Component />} /> : <Route key={id} path={path} element={<Component />} />,
        )}
      </Route>
    </Routes>
  );
}
