import './globals.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router';

import About from '@/app/About';
import Home from '@/app/Home';
import App from '@/app/layouts/App';
import Recipes from '@/app/Recipes';
import Settings from '@/app/Settings';
import Tasks from '@/app/Tasks';
import { ROUTE_NAMES } from '@/router/constants';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Home />}></Route>
          <Route path={ROUTE_NAMES.recipes} element={<Recipes />}></Route>
          <Route path={ROUTE_NAMES.tasks} element={<Tasks />}></Route>
          <Route path={ROUTE_NAMES.about} element={<About />}></Route>
          <Route path={ROUTE_NAMES.settings} element={<Settings />}></Route>
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>
);
