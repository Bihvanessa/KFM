import { NavLink } from 'react-router-dom';
import { Home, Headphones, CalendarDays, HandHeart, MessageCircle } from 'lucide-react';

const ITEMS = [
  { name: 'Home', path: '/', Icon: Home },
  { name: 'Sermons', path: '/sermons', Icon: Headphones },
  { name: 'Events', path: '/events', Icon: CalendarDays },
  { name: 'Support', path: '/support', Icon: HandHeart },
  { name: 'Contact', path: '/contact', Icon: MessageCircle },
];

/** App-style tab bar for phones. */
export const MobileBottomNav = () => (
  <nav
    className="lg:hidden fixed bottom-3 inset-x-3 z-40 rounded-2xl bg-white/90 backdrop-blur-xl shadow-[0_10px_40px_-10px_rgba(7,29,51,0.35)] ring-1 ring-black/5"
    aria-label="Quick navigation"
  >
    <div className="grid grid-cols-5 h-16 max-w-md mx-auto">
      {ITEMS.map(({ name, path, Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
              isActive ? 'text-kfm-blue' : 'text-slate-500 hover:text-kfm-navy-ink'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span className={`flex items-center justify-center w-10 h-7 rounded-full transition-all duration-300 ${isActive ? 'bg-kfm-blue/10' : ''}`}>
                <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.4 : 1.9} />
              </span>
              {name}
            </>
          )}
        </NavLink>
      ))}
    </div>
  </nav>
);
