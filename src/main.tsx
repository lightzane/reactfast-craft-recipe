import './globals.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router';

import About from '@/app/About';
import Home from '@/app/Home';
import App from '@/app/layouts/App';
import { seedData } from '@/data/seed';
import { ROUTE_NAMES } from '@/router/constants';

seedData();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Home />}></Route>
          <Route path={ROUTE_NAMES.about} element={<About />}></Route>
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>
);
