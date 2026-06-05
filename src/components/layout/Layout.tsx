import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  History,
  Link2,
  Settings,
  Bell,
  Menu,
  X,
  LogOut,
  ChevronDown,
} from 'lucide-react';

const navItems = [
  { to: '/', iconPath: "/assets/icons/home-outline.svg", activeIconPath: "/assets/icons/home-filled.svg", label: 'Dashboard' },
  { to: '/payments', iconPath: "/assets/icons/wallet-outline.svg", activeIconPath: "/assets/icons/wallet-filled.svg", label: 'Payment History' },
  { to: '/payment-links', iconPath: "/assets/icons/dollar-wallet-outline.svg", activeIconPath: "/assets/icons/dollar-wallet-filled.svg", label: 'Payment Links' },
];

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation()

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-primary)] relative">
      <div className={`hidden xl:flex absolute top-24 ${isSidebarCollapsed ? 'left-24' : 'left-52'} size-9 bg-[#F0F0F0] !z-[100] rounded-[50%] justify-center items-center cursor-pointer ${isSidebarCollapsed ? "" :""}`}  onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}>
        <div className={`${isSidebarCollapsed ? "rotate-180" :""}`}>
          <svg width="7" height="12" viewBox="0 0 7 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6.29252 1.7125L2.41252 5.59253L6.29252 9.47253C6.68252 9.86253 6.68252 10.4925 6.29252 10.8825C5.90252 11.2725 5.27252 11.2725 4.88252 10.8825L0.2925 6.29253C-0.0975 5.90253 -0.0975 5.27253 0.2925 4.88253L4.88252 0.2925C5.27252 -0.0975 5.90252 -0.0975 6.29252 0.2925C6.67252 0.6825 6.68252 1.3225 6.29252 1.7125Z" fill="#525252"/>
          </svg>
        </div>
      </div>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 ${isSidebarCollapsed ? 'w-28' : 'w-56'} flex flex-col transition-transform duration-300 bg-[var(--bg-primary)] ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 md:static md:z-auto`}
      >
        {/* Logo */}
       <img src="/assets/icons/logo.svg" alt="Logo" className="size-[72px] mt-4 ml-5" />

        {/* Nav */}
        <nav className="flex-1 mt-[90px] py-4 px-2 overflow-y-auto">
          {navItems.map(({ to, iconPath, activeIconPath, label }) => {
            const isActive = location.pathname === to ? true : false;
            return (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setSidebarOpen(false)}
                className={`
                    flex items-center gap-3 px-3 py-3 rounded-lg text-base mb-0.5 transition-all duration-150 
                     ${
                      isActive
                        ? 'text-white'
                        : 'text-[#B5B5B5]'
                    }
                    ${
                       isSidebarCollapsed ? 'justify-center' : 'justify-start'
                    }
                  `}
              >
                {
                  isActive ? <img src={activeIconPath} alt={`${label} icon`} className="size-[22px]" /> : <img src={iconPath} alt={`${label} icon`} className="size-[22px]" />
                }
                <>
                  {
                    isSidebarCollapsed ? null : <span>{label==="Dashboard" ? "Home" : label}</span>
                  }
                </>
              </NavLink>
            )
          }
          )}
        </nav>

        {/* User / Bottom */}
        <div className="p-3 mb-6">
          <button
            className={`flex items-center gap-2.5 w-full px-2 py-2 rounded-lg ${isSidebarCollapsed ? 'justify-center' : 'justify-start'}`}
          >
            <div className="size-[46px] rounded-[14px] bg-slate-500 flex items-center justify-center text-white text-lg font-semibold flex-shrink-0">
              AK
            </div>
            {
              isSidebarCollapsed ? null : 
              <div className="flex-1 text-left min-w-0">
                <p className="text-base font-medium text-white truncate">Arshi Kohli</p>
                <p className="text-xs text-[#CECECE] truncate">Berlin, Germany</p>
              </div>
            }
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-x-auto">
        {/* Top bar */}
        <header className="flex items-center justify-between px-4 md:pl-0 md:pr-8 h-20 flex-shrink-0">
          <div className="flex items-center gap-7">
            <button
              className="md:hidden text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-6 h-6" color='grey' />}
            </button>
            <p className="text-white font-[550] text-lg">{navItems.find((item) => item.to === location.pathname)?.label || 'Dashboard'}</p>
            <input type="text" placeholder="Search for anything" className="hidden md:inline-block outline-none w-fit xl:w-[408px] rounded-[54px] bg-transparent border border-[#848484] py-2 px-5 text-sm text-neutral-200 placeholder:text-neutral-200" />
          </div>

          <div className="hidden xl:flex items-center gap-7">
            <div className="w-fit cursor-pointer">
              <svg width="30" height="33" viewBox="0 0 30 33" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M24.5194 17.858C23.5301 17.2044 23.2176 15.1803 23.2176 12.5008C23.2176 7.57048 19.2203 3.57227 14.2891 3.57227C9.35781 3.57227 5.36049 7.57048 5.36049 12.5008C5.36049 15.1803 5.04888 17.2044 4.05871 17.858C2.3096 19.0124 1.78906 20.3142 1.78906 21.4294C1.78906 23.216 3.09085 26.7866 14.2891 26.7866C25.4864 26.7866 26.7891 23.216 26.7891 21.4294C26.7891 20.3142 26.2676 19.0124 24.5194 17.858ZM9.14174 28.2589C9.78192 30.5008 11.8417 32.1437 14.2891 32.1437C16.7364 32.1437 18.7962 30.5008 19.4373 28.2589C17.9623 28.4589 16.2596 28.5723 14.2891 28.5723C12.3185 28.5723 10.6158 28.4589 9.14174 28.2589Z" fill="white"/>
                <circle cx="22.8604" cy="6.42829" r="5.35714" fill="#FFCD38" stroke="#212121" stroke-width="2.14286"/>
              </svg>
            </div>
            <button
              className="cursor-pointer flex items-center gap-1.5 px-3 py-2 bg-white text-black text-base font-semibold rounded-2xl "
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <ellipse cx="12" cy="15.5" rx="2" ry="3.5" fill="#CECECE"/>
                <path d="M22.4351 20.2596V11.3182C22.4351 10.083 21.4302 9.07812 20.1949 9.07812H3.80261C2.56738 9.07812 1.5625 10.083 1.5625 11.3182V20.2596C1.5625 21.4949 2.56738 22.4998 3.80261 22.4998H20.1949C21.4302 22.4998 22.4351 21.4949 22.4351 20.2596ZM20.9351 20.2596C20.9351 20.6676 20.6029 20.9998 20.1949 20.9998H3.80261C3.39465 20.9998 3.0625 20.6676 3.0625 20.2596V11.3182C3.0625 10.9103 3.39465 10.5781 3.80261 10.5781H20.1949C20.6029 10.5781 20.9351 10.9103 20.9351 11.3182V20.2596Z" fill="#3A3A3A"/>
                <path d="M11.9987 11.7969C10.2756 11.7969 8.92578 13.551 8.92578 15.79C8.92578 18.0294 10.2756 19.7836 11.9987 19.7836C13.7217 19.7836 15.0715 18.0294 15.0715 15.79C15.0715 13.551 13.7217 11.7969 11.9987 11.7969ZM11.9987 18.2836C11.1461 18.2836 10.4258 17.1417 10.4258 15.79C10.4258 14.4387 11.1461 13.2969 11.9987 13.2969C12.8512 13.2969 13.5715 14.4387 13.5715 15.79C13.5715 17.1417 12.8512 18.2836 11.9987 18.2836Z" fill="#3A3A3A"/>
                <path d="M11.9994 8.34302C12.4136 8.34302 12.7494 8.0072 12.7494 7.59302V4.0806L13.5664 4.90869C13.7133 5.05774 13.9066 5.13208 14.1004 5.13208C14.2908 5.13208 14.4809 5.0603 14.627 4.91602C14.9221 4.62524 14.9251 4.15027 14.6343 3.85547L12.5353 1.72792C12.399 1.58807 12.2101 1.5 11.9994 1.5C11.7887 1.5 11.5998 1.58807 11.4635 1.72792L9.36452 3.85547C9.07375 4.15027 9.07668 4.62524 9.37184 4.91602C9.66628 5.20715 10.1413 5.20349 10.4324 4.90869L11.2494 4.0806V7.59302C11.2494 8.0072 11.5852 8.34302 11.9994 8.34302Z" fill="#3A3A3A"/>
                <path d="M6.01147 15.0391H6.00378C5.5896 15.0391 5.25781 15.3749 5.25781 15.7891C5.25781 16.2032 5.59729 16.5391 6.01147 16.5391C6.42566 16.5391 6.76147 16.2032 6.76147 15.7891C6.76147 15.3749 6.42566 15.0391 6.01147 15.0391Z" fill="#3A3A3A"/>
                <path d="M18.0193 15.0391H18.0116C17.5974 15.0391 17.2656 15.3749 17.2656 15.7891C17.2656 16.2032 17.6051 16.5391 18.0193 16.5391C18.4335 16.5391 18.7693 16.2032 18.7693 15.7891C18.7693 15.3749 18.4335 15.0391 18.0193 15.0391Z" fill="#3A3A3A"/>
              </svg>

              <span>
               Withdraw
              </span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto pr-0 md:pr-8 pb-8">
          <div className="w-full bg-[var(--bg-secondary)] min-h-[88dvh] rounded-[18px] p-0 xl:p-7">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
