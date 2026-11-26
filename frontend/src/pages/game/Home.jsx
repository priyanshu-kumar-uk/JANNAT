import React from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Gift,
  CalendarCheck,
  NotebookIcon,
  BellIcon,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import Banner from '../../components/games/Banner';
import CheckIn from '../../components/games/CheckIn';
import GamesGrid from '../../components/games/GamesGrid';
import HomeBalance from '../../components/games/HomeBalance';

const Home = () => {
  const { user, isAuthenticated } = useAuth();
  return (
    <div className="w-full min-h-full bg-white flex flex-col font-sans select-none pb-20 relative text-black">



      <header className="sticky top-0 z-30 w-full bg-white border-b border-gray-200 shadow-xs">
        <div className="w-full px-3.5 py-2.5 flex items-center justify-between">
          {/* Left Brand */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-white border border-gray-200 p-0.5 shadow-xs flex items-center justify-center">
              <img
                src="/logo/Jannat-Logo.png"
                alt="Jannat Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-sm font-black tracking-tight text-black uppercase">
              Jannat
            </span>
          </Link>

    <div>
      <BellIcon className='text-gray-500 w-5 cursor-pointer'/>
    </div>
        </div>
      </header>


      <HomeBalance />

      <Banner />

      <CheckIn />

      <GamesGrid />

    </div>
  );
};

export default Home;