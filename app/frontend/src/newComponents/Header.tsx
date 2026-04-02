// ====================================================================
// --- 3. Header Component (Would typically be in 'Header.tsx')
// ====================================================================
import { MenuIcon, XIcon, SunIcon, MoonIcon, ChevronLeftIcon, ChevronRightIcon } from './Icons';
import ProfileDropdown from './ProfileDropdown'; // Adjust the import path as necessary
import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { type AppDispatch } from '../store/store';
// import { useMsal } from "@azure/msal-react";
import { getHeader } from '../services/LakeHouseService';
import  Http  from '../services/HttpService';
import { waitForStoredUser } from '@/lib/utils';

// Define a type for the Header props
interface HeaderProps {
    toggleMobileSidebar: () => void;
    isMobileSidebarOpen: boolean;
    isDarkMode: boolean;
    toggleDarkMode: () => void;
    toggleSidebarCollapsed: () => void;
    isSidebarCollapsed: boolean;
}

const Header = ({ toggleMobileSidebar, isMobileSidebarOpen, isDarkMode, toggleDarkMode, toggleSidebarCollapsed, isSidebarCollapsed }: HeaderProps) => {
  const commonClasses = isDarkMode 
    ? "bg-gray-800 text-white shadow-lg" 
    : "bg-white text-gray-800 shadow-md";

    const SidebarToggleIcon = isSidebarCollapsed ? ChevronRightIcon : ChevronLeftIcon;
    const [header, setHeader] = useState<any>({});
    const [company, setCompany] = useState<any>({});


    // const { accounts } = useMsal();
    // const user = accounts[0];
    const dispatch = useDispatch<AppDispatch>();
    const didFetch = useRef(false);
    useEffect(() => {
      const fetchHeader = async () => {
            try {

              if (didFetch.current) return;
              didFetch.current = true;
              
              // const role = user?.idTokenClaims?.roles || ["Data_Plexus_Read.Read","Data_Plexus_Admin.Read"]
              const finalUser:any = await waitForStoredUser();
              
              const result = await getHeader();
              const res:any = await Http.get("/v1/organizations/"+finalUser.organizationId);
              setCompany(res.data);
              setHeader(result);
            } catch (err) {
              console.error("Error:", err);
            }
          };
      
          fetchHeader();
    }, [dispatch]);

  return (
    // <header className={`fixed top-0 left-0 right-0 h-16 z-50 flex items-center justify-between px-4 transition-colors duration-300 ${commonClasses}`}>
    <header className={`fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-3 md:px-4 ${commonClasses}`}>
  
      {/* Left Section: Sidebar Toggle and Logo */}
      <div className="flex items-center">
        {/* Desktop Collapse Toggle (Visible md and up) */}
        <button 
          onClick={toggleSidebarCollapsed} 
          className="hidden md:block p-2 rounded-lg hover:bg-indigo-500/10 transition-colors duration-200 mr-3"
          aria-label="Toggle Sidebar Collapse"
        >
          <SidebarToggleIcon className="w-6 h-6" />
        </button>
        
        {/* Mobile Sidebar Toggle (Visible under md) */}
        <button 
          onClick={toggleMobileSidebar} 
          className="md:hidden p-2 rounded-lg hover:bg-indigo-500/10 transition-colors duration-200 mr-3"
          aria-label="Toggle Mobile Sidebar"
        >
          {isMobileSidebarOpen ? <XIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
        </button>

        {/* <div className="flex items-center gap-3"> */}
        <div className="flex items-center gap-2 min-w-0">

          {/* <img
              src={`${import.meta.env.VITE_API_URL}${company.logoUrl}`}
              alt="Company Logo"
              className="h-10 w-auto object-contain" */}
            {/* /> */}
          <img
              src={`${import.meta.env.VITE_API_URL}${company.logoUrl}`}
              alt="Company Logo"
              className="h-8 md:h-10 w-auto object-contain shrink-0"
            />

          
            {/* <span className="text-xl font-bold text-indigo-500">
              {company.name} ({header["lakehouse"]})
            </span> */}
            <div className="flex flex-col min-w-0">
              <span className="text-sm md:text-lg font-semibold text-indigo-500 truncate max-w-[160px] sm:max-w-[240px] md:max-w-none">
                {company.name}
              </span>
              <span className="text-xs text-gray-500 truncate max-w-[160px] sm:max-w-[240px] md:max-w-none">
                {header["lakehouse"]}
              </span>
            </div>

        </div>

      </div>

      {/* Right Section: Utility Controls (Search, Help, Dark Mode, Profile) */}
      {/* <nav className="flex items-center space-x-2 md:space-x-3"> */}
      <nav className="flex items-center gap-2 shrink-0">
  
        {/* Search Button */}
        {/* <button 
          className="p-2 rounded-full hover:bg-indigo-500/10 transition-colors duration-200 opacity-75 hover:opacity-100"
          aria-label="Search"
          title="Search"
        >
          <SearchIcon className="w-6 h-6" />
        </button> */}

        {/* Help Button */}
        {/* <button 
          className="p-2 rounded-full hover:bg-indigo-500/10 transition-colors duration-200 opacity-75 hover:opacity-100"
          aria-label="Help"
          title="Help"
        >
          <HelpCircleIcon className="w-6 h-6" />
        </button> */}
        
        {/* Dark Mode Toggle */}
        <button 
          onClick={toggleDarkMode} 
          className="p-2 rounded-full hover:bg-indigo-500/10 transition-colors duration-200"
          aria-label="Toggle Dark Mode"
        >
          {isDarkMode ? <SunIcon className="w-6 h-6 text-yellow-400" /> : <MoonIcon className="w-6 h-6 text-gray-700" />}
        </button>
        
        {/* Profile Dropdown */}
        <ProfileDropdown isDarkMode={isDarkMode} />
      </nav>
    </header>
  );
};
export default Header;