import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import {
  Home,
  Users,
  ServerCog,
  ShoppingCart,
  Boxes
} from 'lucide-react';

import { Clients } from './pages/Clients';
import { Services } from './pages/Services';
import { Orders } from './pages/Orders';

const Dashboard = () => (
  <div className="p-8 max-w-6xl mx-auto">
    <div className="bg-surface border border-border rounded-xl p-8 text-center max-w-2xl mx-auto mt-12 shadow-sm relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-purple-600"></div>
      <Boxes size={48} className="text-primary mx-auto mb-6 opacity-80" />
      <h1 className="text-3xl font-bold mb-4 text-text-main">Command Center</h1>
      <p className="text-text-muted text-lg leading-relaxed mb-8">
        Welcome to the UN RSCE Cost Recovery Dashboard. Use the navigation panel on the left to initiate domain operations across Clients, Services, and Orders.
      </p>
      <div className="flex gap-4 justify-center">
        <Link to="/clients" className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-lg font-medium transition-colors">Start with Clients</Link>
      </div>
    </div>
  </div>
);

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 bg-surface border-r border-border flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-border">
          <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center text-primary">
            <Boxes size={20} />
          </div>
          <span className="font-semibold text-lg text-text-main tracking-tight">Cost Recovery</span>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-2">
          <Link to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-hover transition-colors">
            <Home size={18} />
            <span className="font-medium text-sm">Dashboard</span>
          </Link>
          <Link to="/clients" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-hover transition-colors">
            <Users size={18} />
            <span className="font-medium text-sm">Clients</span>
          </Link>
          <Link to="/services" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-hover transition-colors">
            <ServerCog size={18} />
            <span className="font-medium text-sm">Services</span>
          </Link>
          <Link to="/orders" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-hover transition-colors">
            <ShoppingCart size={18} />
            <span className="font-medium text-sm">Orders</span>
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/services" element={<Services />} />
          <Route path="/orders" element={<Orders />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
