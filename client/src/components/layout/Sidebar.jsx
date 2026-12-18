
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  FolderOpen,
  Video,
  Image,
  Sparkles,
  Settings,
  Clapperboard,
  X,
} from "lucide-react";

const navigation = [
  {
    name: "Overview",
    path: "/",
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: "My Projects",
    path: "/projects",
    icon: FolderOpen,
  },
  {
    name: "Video Studio",
    path: "/video-studio",
    icon: Video,
  },
  {
    name: "Creative Assets",
    path: "/creative-assets",
    icon: Image,
  },
  {
    name: "AI Generation",
    path: "/ai-generation",
    icon: Sparkles,
  },
];

function Sidebar({ mobileMenu, setMobileMenu }) {
  const linkClass = ({ isActive }) =>
    `w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
      isActive
        ? "bg-violet-600/20 text-violet-300 border border-violet-500/20"
        : "text-gray-400 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <>
      {/* Mobile Overlay */}
      {mobileMenu && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64
        bg-[#11111D] border-r border-white/5 p-6
        flex flex-col transition-transform duration-300
        ${
          mobileMenu
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center">
              <Clapperboard size={22} />
            </div>

            <div>
              <h2 className="font-bold text-lg">Creative AI</h2>
              <p className="text-xs text-gray-500">STUDIO</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenu(false)}
            className="lg:hidden text-gray-400"
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        {/* Navigation */}
        <p className="text-xs font-semibold text-gray-500 tracking-widest mb-4">
          WORKSPACE
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setMobileMenu(false)}
                className={linkClass}
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="mt-auto">
          <div className="rounded-2xl bg-gradient-to-br from-violet-600/20 to-blue-600/10 border border-white/10 p-4 mb-5">
            <Sparkles className="text-violet-400 mb-3" size={22} />

            <h3 className="font-semibold text-sm">
              AI Creative Engine
            </h3>

            <p className="text-xs text-gray-400 mt-2 leading-relaxed">
              Transform videos into creative campaigns with AI.
            </p>
          </div>

          <NavLink
            to="/settings"
            onClick={() => setMobileMenu(false)}
            className={linkClass}
          >
            <Settings size={18} />
            Settings
          </NavLink>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
