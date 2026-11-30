import { Route, Routes } from 'react-router';
import { ROUTES } from './routes';
import { SiteLayout } from './SiteLayout';

export function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        {ROUTES.map(({ id, path, Component }) =>
          path === '/' ? <Route key={id} index element={<Component />} /> : <Route key={id} path={path} element={<Component />} />,
        )}
      </Route>
    </Routes>
  );
}
