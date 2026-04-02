// ====================================================================
// --- 2. ProfileDropdown Component (Would typically be in 'ProfileDropdown.tsx')
// ====================================================================
import { useState, useEffect, useRef, useMemo } from 'react';
import { ChevronDownIcon } from './Icons'; // Adjust the import path as necessary
import { useMsal } from "@azure/msal-react";
import { logAction } from '@/services/UserTracking';
import { useAuth } from "@/context/AuthContext";
interface DropdownProps {
    isDarkMode: boolean;
}
  

const ProfileDropdown = ({ isDarkMode }: DropdownProps) => {
  const { user } = useAuth(); // ✅ already loaded
  const [isOpen, setIsOpen] = useState(false);
  // const [initials, setInitials] = useState('MK')
  const dropdownRef = useRef<HTMLDivElement>(null); // Added type for useRef
  const { instance } = useMsal();
  const toggleDropdown = () => setIsOpen(prev => !prev);
  const closeDropdown = () => setIsOpen(false);
  const initials = useMemo(() => {
    if (!user) return "";
    const name = user.name || user.fullName;
    if (!name) return "";
    const parts = name.trim().split(" ");
    return parts.length === 1
      ? parts[0][0].toUpperCase()
      : parts[0][0].toUpperCase() + parts[parts.length - 1][0].toUpperCase();
  }, [user]);
  // Assuming getInitials is defined outside or imported
    
    const handleLogout = () => {
        logAction("Logout User", "-", "-", user.userId || 0, user.organizationId || 0);
        // Remove normal login data
        localStorage.removeItem("app_user");
        localStorage.removeItem("app_user");

        // Remove MSAL user
        const allAccounts = instance.getAllAccounts();

        if (allAccounts.length > 0) {
          instance.logoutRedirect({
            postLogoutRedirectUri: "/",
          });
        } else {
          // Normal login → redirect manually
          window.location.href = "/login";
        }

        closeDropdown();
      };

    // const loadUser = async () => {
    //   let finalUser: any = null;

    //   // // ✔ Case 1: MSAL user available
    //   if (accounts && accounts[0]) {
    //     finalUser = accounts[0];
    //   }
    //   else {
    //     // ✔ Case 2: Wait until localStorage loads
    //     finalUser = await waitForStoredUser();
    //   }
    //   if (finalUser && finalUser.name) {
    //     setInitials(getInitials(finalUser.name));
    //   }
    //   else if( finalUser && finalUser.fullName) {
    //     setInitials( getInitials(finalUser.fullName));
    //   }
    //     else {
    //     setInitials('');
    //   }

    //   console.log("Final Loaded User:", finalUser);
    //   setUser(finalUser);
    // }
    useEffect(() => {
        
        // loadUser();
        const handleClickOutside = (event: MouseEvent) => { // Added type for event
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
            closeDropdown();
        }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    // }, [accounts]);
    }, []);

  const dropdownItemClasses = isDarkMode 
    ? "block px-4 py-2 text-sm text-gray-200 hover:bg-indigo-700/50"
    : "block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-100";
  return (
    // <div className="relative" ref={dropdownRef}>
    <div className="relative shrink-0" ref={dropdownRef}>

      <button 
        onClick={toggleDropdown} 
        className="flex items-center space-x-2 p-1 rounded-full hover:ring-2 ring-indigo-500 transition-all duration-200"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {/* User Avatar Placeholder */}
        <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold">
          {initials}
        </div>
        <ChevronDownIcon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : 'rotate-0'}`} />
      </button>

      {isOpen && (
        <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-xl py-1 z-50 transition-all origin-top-right 
          ${isDarkMode ? 'bg-gray-700 border border-gray-600' : 'bg-white border border-gray-200'}`}
        >
          {/* <a href="/#about" className={dropdownItemClasses} onClick={closeDropdown}>Profile</a>
          <a href="/#setting" className={dropdownItemClasses} onClick={() => { closeDropdown(); navigate("/setting"); }}>Settings</a> */}
          
          {/* <div className={`h-px my-1 ${isDarkMode ? 'bg-gray-600' : 'bg-gray-200'}`}></div> */}
          <a 
            href="#" 
            className={dropdownItemClasses} 
            onClick={(e) => { 
              e.preventDefault(); 
              handleLogout(); 
            }}
          >
            Sign out
          </a>
        </div>
      )}
    </div>
  );
};
export default ProfileDropdown;
