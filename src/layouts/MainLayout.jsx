import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { menuItems } from "../config/menu";
import { useAuth } from "../context/useAuth";

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const items = menuItems.filter((item) => item.roles.includes(user?.role));

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-[#f3f6f4] text-slate-900">
      <div className="flex min-h-screen">
        <aside className={`${open ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 z-30 w-72 bg-[#10231c] text-white transition md:static md:translate-x-0`}>
          <div className="flex h-16 items-center justify-between px-5">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-emerald-200">SmartSlot</p>
              <p className="font-semibold">Resource planning</p>
            </div>
            <button className="md:hidden" type="button" onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
          </div>
          <nav className="space-y-1 px-3 py-4">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                    isActive ? "bg-emerald-700 text-white" : "text-emerald-50 hover:bg-white/10"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
            <button className="rounded-lg p-2 md:hidden" type="button" onClick={() => setOpen(true)}>
              <Menu size={18} />
            </button>
            <div className="hidden text-sm text-slate-500 md:block">Team allocation workspace</div>
            <div className="flex items-center gap-3">
              <button type="button" className="text-right" onClick={() => navigate("/profile")}>
                <div className="text-sm font-semibold">{user?.fullName}</div>
                <div className="text-xs text-slate-500">{user?.role}</div>
              </button>
              <button type="button" className="rounded-lg border border-slate-200 p-2" onClick={handleLogout} title="Logout">
                <LogOut size={16} />
              </button>
            </div>
          </header>
          <main className="flex-1 px-4 py-6 md:px-8">
            <Outlet />
          </main>
        </div>
      </div>
      {open && <button className="fixed inset-0 z-20 bg-black/30 md:hidden" type="button" onClick={() => setOpen(false)} />}
    </div>
  );
}
