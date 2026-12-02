import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DashboardLayout({ title, roleLabel, navItems }) {
  const { profile, logout } = useApp();
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-parchment">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200 bg-white p-5 lg:flex">
        <Link to="/" className="flex items-center gap-2.5 pb-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-terracotta text-white">
            <span className="font-serif text-base font-bold">A</span>
          </div>
          <div>
            <p className="font-serif text-lg font-bold text-stone-900">nammaMarabu</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-terracotta">
              {roleLabel}
            </p>
          </div>
        </Link>

        <nav className="flex-1 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'text-stone-600 hover:bg-sand hover:text-stone-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-stone-200 pt-4">
          <Link
            to="/marketplace"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-sand"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Marketplace</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="space-y-3 border-b border-stone-200 bg-white px-4 py-3.5 sm:px-8">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="truncate font-serif text-lg font-bold text-stone-900 sm:text-xl">{title}</h1>
              <p className="truncate text-xs text-stone-500">
                Signed in as <span className="font-semibold text-stone-800">{profile?.full_name}</span> ({profile?.email})
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Shop</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 lg:hidden">
            {navItems.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-semibold ${
                  location.pathname === to ? 'bg-stone-900 text-white' : 'bg-sand text-stone-700'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
