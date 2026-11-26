import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from '../App';
import Home from '../pages/game/Home';
import Parity from '../pages/game/Parity';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Dashboard from '../pages/user/Dashboard';
import Recharge from '../pages/recharge/Recharge';
import Withdraw from '../pages/recharge/Withdraw';
import Invite from '../pages/invite/Invite';
import AdminLayout from '../admin/components/AdminLayout';
import AdminDashboard from '../admin/pages/AdminDashboard';
import AdminRecharge from '../admin/pages/AdminRecharge';
import AdminWithdraw from '../admin/pages/AdminWithdraw';
import AdminUsers from '../admin/pages/AdminUsers';

export const routes = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/admin/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <AdminDashboard />,
      },
      {
        path: 'recharge',
        element: <AdminRecharge />,
      },
      {
        path: 'withdraw',
        element: <AdminWithdraw />,
      },
      {
        path: 'users',
        element: <AdminUsers />,
      },
    ],
  },
  {
    element: <App />,
    children: [
      {
        path: '/',
        element: <Home />,
      },
      {
        path: '/parity',
        element: <Parity />,
      },
      {
        path: '/invite',
        element: <Invite />,
      },
      {
        path: '/recharge',
        element: <Recharge />,
      },
      {
        path: '/withdraw',
        element: <Withdraw />,
      },
      {
        path: '/account',
        element: <Dashboard />,
      },
    ],
  },
]);

export default routes;
