import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

export default function MainLayout() {
  return (
    <div style={{ height: '100%', position: 'relative' }}>
      <div className="screen-scroll">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}
