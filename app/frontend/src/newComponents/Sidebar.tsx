// ====================================================================
// --- 4. Sidebar Component
// ====================================================================
import { TachometerIcon, ClipboardListIcon, UsersIcon, SettingsIcon, AdminIcon } from "./Icons";
import { Link } from 'react-router-dom';
import '../style/HeadreMenu.css'
import React, { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@/store/store';
import { getMenuInfoByUserRole, getUserInfoByEmailAsync } from '@/services/ReportService';
import { setNavigatorItems, setUserInfo, setUserInfoRole } from '@/store/reportStore';
import { useMsal } from "@azure/msal-react";
import { waitForStoredUser } from "@/lib/utils";
import { ChartBarIcon } from "lucide-react";
import { useLocation } from "react-router-dom";
// --- INTERFACES ---

interface SidebarProps {
    isSidebarOpen: boolean;
    toggleSidebar: () => void;
    isDarkMode: boolean;
    isSidebarCollapsed: boolean;
}

// Define the correct structure for a link item
interface SidebarLink {
    name: string;
    href: string;
    icon: React.ElementType; 
    path?: string; 
    allowedRoles?: string[]; 
    children?: SidebarLink[]; 
}

// Interface for API-driven items (used in getNavigationDetials)
interface NavItem {
    icon?: string;
    label: string;
    path: string;
    allowedRoles: string[];
    children?: NavItem[];
    reportId?: string;
    parentItem?: string;
    navId?: string;
}

// --- SIDEBAR COMPONENT ---

const Sidebar = ({ isSidebarOpen, toggleSidebar, isDarkMode, isSidebarCollapsed }: SidebarProps) => {
    
    // --- Styles ---
    const linkClasses = isDarkMode
        ? "hover:bg-indigo-600/50 hover:text-white"
        : "hover:bg-indigo-500/10 hover:text-indigo-600";
        
    // --- State & Context ---
    // const [reportList, setReportList] = useState<any[]>([]);
    const [baseMenuConfig, setBaseMenuConfig] = useState<any[]>([]);
    const [openSubMenu, setOpenSubMenu] = useState<string | null>(null); // State for dropdown menu
    const location = useLocation();
    const activePath = location.pathname; // current route
    const dispatch = useDispatch<AppDispatch>();
    const [currentRole, setCurrentRole] = useState("");
    const { instance,accounts } = useMsal();
    // console.log(reportList);
    console.log("Accounts from MSAL:", instance.getAllAccounts());
    console.log(accounts)
    // Safely access the user object
    const roleMap: any = {
      1: "SuperAdmin",
      2: "Admin",
      5: "Viewer",
    };
    
    // Kept transformation functions as provided, ensuring TypeScript compatibility
    const transformNavItems = (items: any[]): SidebarLink[] => {

      const normalizeRoles = (roles: any) => {
        const existing = Array.isArray(roles) ? roles : [roles].filter(r => r);
        return ["SuperAdmin", "Admin", ...existing];
      };
      console.log(normalizeRoles(currentRole));

      return items.map((item) => ({
        name: item.label,
        href: "#" + item.label.toLowerCase(),
        icon: ClipboardListIcon,
        path: item.reportId 
          ? `/report/${item.reportId}/${item.navId}/${item.workspaceId}` 
          : "#",

        // ✅ APPLY normalizeRoles HERE
        allowedRoles: normalizeRoles(currentRole),

        reportId: item.reportId,
        parentItem: item.parentItem,

        ...(item.children && item.children.length > 0
          ? { children: transformNavItems(item.children) }
          : {}),
      }));
    };
    const didFetch = useRef(false);
    const didFetchRoles = useRef(false);
    const getNavigationDetials = async (role: any[]) => {
      console.log("Fetching navigation details for roles:", role);
        if (didFetch.current) return;
        didFetch.current = true;
        const apiItems = await getMenuInfoByUserRole(role);
        
        dispatch(setNavigatorItems(apiItems));

        const itemMap: Record<string, any> = {};
        apiItems.forEach((item: any) => {
            // Ensure allowedRoles is an array, assuming item.group is the role string/array
            const rolesArray = Array.isArray(item.group) ? item.group : (item.group ? [item.group] : []);
            
            itemMap[item.id] = {
                navId: item.id,
                icon: item.icon,
                label: item.name,
                path: item.reportId ? `/report/${item.reportId}/${item.navId}/${item.workspaceId}` : '#',
                allowedRoles: rolesArray,
                reportId: item.reportId,
                workspaceId: item.workspaceId,
                children: [],
                parentItem: item.parentItem
            };
        });

        const tree: NavItem[] = [];
        apiItems.forEach((item: any) => {
            if (item.parentItem && item.parentItem !== "main" && itemMap[item.parentItem]) {
                itemMap[item.parentItem].children?.push(itemMap[item.id]);
            } else {
                tree.push(itemMap[item.id]); 
            }
        });
        setBaseMenuConfig(tree);
    }
    const loadSidebarData = async (user: any) => {
        const rolecheck = roleMap[user.role] || "Viewer";
        setCurrentRole(rolecheck);
        console.log("user role", rolecheck)
        await getNavigationDetials([user.role]);

        // const reports = await getReportListAsync();
        // setReportLists(reports);
        // dispatch(setReportLists(reports));

        const email = user?.username || user?.email || "";
        if(didFetchRoles.current) return;
        didFetchRoles.current = true;
        const userInfo = await getUserInfoByEmailAsync(email);
        dispatch(setUserInfoRole(user));
        dispatch(setUserInfo(userInfo));
    };

    useEffect(() => {
      const loadUser = async () => {
        let finalUser: any = null;

        // ✔ Case 1: MSAL user available
        // if (accounts && accounts[0]) {
        //   finalUser = accounts[0];
        // }
        // else {
          // ✔ Case 2: Wait until localStorage loads
          finalUser = await waitForStoredUser();
        // }

        console.log("Final Loaded User:", finalUser);
        await loadSidebarData(finalUser);
      };

      loadUser();
    // }, [accounts]);
    }, []);

    
    // --- Static/Dynamic Sidebar Links ---
    const sidebarLinks: SidebarLink[] = [
    { 
      name: "Home", 
      href: "#dashboard", 
      icon: TachometerIcon, 
      path: "/#", 
      allowedRoles: []
    },

    {
      name: "Super Admin",
      href: "#super_admin",
      icon: ChartBarIcon,
      allowedRoles: ["SuperAdmin"],
      children: [
        { name: "Application Administrator", href: "#application-administrator", icon: AdminIcon, path: "/application-administrator", allowedRoles: ["SuperAdmin"] },
        { name: "Subcriptions", href: "#subcriptions", icon: AdminIcon, path: "/subcriptions-plan", allowedRoles: ["SuperAdmin"] },
        { name: "Organisation Subcription", href: "#org-subcriptions", icon: AdminIcon, path: "/organisation-sub", allowedRoles: ["SuperAdmin"] },
      ],
    },

    { 
      name: "Manage Users",
      href: "#navigation",
      icon: UsersIcon,
      path: "#users",
      allowedRoles: ["SuperAdmin", "Admin"],  // 👈 ROLE 1 AND 2 CAN SEE
      children: [
        { name: "User", href: "#users", icon: UsersIcon, path: "/users", allowedRoles: ["SuperAdmin", "Admin"] },
        { name: "User Access", href: "#users", icon: UsersIcon, path: "/useraccess", allowedRoles: ["SuperAdmin", "Admin"] },
        { name: "Roles", href: "#roles", icon: UsersIcon, path: "/roleaccess", allowedRoles: ["SuperAdmin", "Admin"] },
      ]
    },

    {
      name: "Admin",
      icon: SettingsIcon,
      href: "#admin",
      allowedRoles: ["SuperAdmin", "Admin"], // 👈 ROLE 1 & 2 CAN SEE
      children: [
        { name: "Navigation", href: "#users", icon: AdminIcon, path: "/admin", allowedRoles: ["SuperAdmin", "Admin"] },
        { name: "Multi PBI Capacity", href:"#pbicapacity", icon: AdminIcon, path: "/pbicapacity", allowedRoles: ["SuperAdmin", "Admin"] },
        { name: "Report Subcription", href:"#report-subcription", icon: AdminIcon, path: "/subcription", allowedRoles: ["SuperAdmin", "Admin"] },
        { name: "Semantic Scheduler", href:"#semantic-scheduler", icon: AdminIcon, path: "/semantic-scheduler", allowedRoles: ["SuperAdmin", "Admin"] },
        { name: "Theme Setting", href:"#setting", icon: AdminIcon, path: "/setting", allowedRoles: ["SuperAdmin", "Admin"] },
        { name: "User Tracking", href: "#user-tracking", icon: AdminIcon, path: "/user-tracking", allowedRoles: ["SuperAdmin", "Admin"] },
        { name: "Fabric Capacity", href: "#fabric-capacity", icon: AdminIcon, path: "/fabric-capacity", allowedRoles: ["SuperAdmin", "Admin"] },
      ],
    },

    // Other dynamic links...
    ...transformNavItems(baseMenuConfig),
  ];



    // --- RENDER ---
    return (
        <>
            {/* Mobile Backdrop (Overlay) */}
            {isSidebarOpen && (
              <div 
                className="fixed inset-0 z-40 bg-gray-900/50 md:hidden transition-opacity duration-300" 
                onClick={toggleSidebar}
              ></div>
            )}



            {/* Sidebar Content */}
            <div
              className={`
                fixed top-16 left-0 
                h-[calc(100vh-4rem)] 
                z-40
                overflow-y-auto                         
                transition-all duration-300 ease-in-out
                ${isSidebarCollapsed ? 'w-20' : 'w-64'}
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                ${isDarkMode ? 'bg-gray-900 text-gray-100 border-r border-gray-700' : 'bg-white text-gray-700 border-r border-gray-200'}
              `}
            >

                <div className="p-4 space-y-2 flex-grow overflow-y-auto">
                    
                    {/* Main Menu Header */}
                    <p className={`text-sm font-semibold uppercase opacity-50 mb-4 transition-opacity duration-200 
                        ${isSidebarCollapsed ? 'md:opacity-0' : 'md:opacity-50'}`}>
                        Main Menu
                    </p>
                    
                    {/* MAPPING SIDEBAR LINKS WITH DROPDOWN LOGIC */}
                    {sidebarLinks
                      .filter(item => 
                        (item.allowedRoles ?? []).length === 0 || (item.allowedRoles ?? []).includes(currentRole)
                      )
                      .map(item => (
                        <div key={item.name}>
                          {/* Parent item */}
                          {item.children ? (
                            // If it has children, use div to toggle submenu
                            <div
                              onClick={() => setOpenSubMenu(item.name)}
                              className={`flex items-center p-3 rounded-xl font-medium transition-colors duration-200 group cursor-pointer 
                                  ${linkClasses}
                                  ${
                                    openSubMenu === item.name ||
                                    (item.children?.some(c => c.path === activePath))
                                      ? (isDarkMode ? "bg-indigo-600 text-white" : "bg-indigo-100 text-indigo-700")
                                      : ""
                                  }
                              `}
                            >

                              <item.icon className="w-6 h-6 flex-shrink-0" />
                              <span className={`ml-3 ${isSidebarCollapsed ? 'md:w-0 md:opacity-0' : 'md:w-auto md:opacity-100'}`}>
                                {item.name}
                              </span>
                              {/* Dropdown indicator */}
                              <svg 
                                className={`ml-auto w-4 h-4 transition-transform duration-200 ${openSubMenu === item.name ? 'rotate-90' : 'rotate-0'}`}
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0-1.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                          ) : (
                            // ✅ If no children, wrap with Link for navigation
                            <Link
                              to={item.path || '#'}
                              className={`
                                flex items-center p-3 rounded-xl font-medium transition-colors duration-200 group cursor-pointer 
                                ${linkClasses}
                                ${
                                  activePath === item.path
                                    ? (isDarkMode ? "bg-indigo-600 text-white" : "bg-indigo-100 text-indigo-700")
                                    : ""
                                }
                              `}
                            >
                              <item.icon className="w-6 h-6 flex-shrink-0" />
                              <span className={`ml-3 ${isSidebarCollapsed ? 'md:w-0 md:opacity-0' : 'md:w-auto md:opacity-100'}`}>
                                {item.name}
                              </span>
                            </Link>
                          )}

                          {/* Submenu */}
                          {item.children && openSubMenu === item.name && (
                            <div className="pl-6 py-1 space-y-1">
                              {item.children
                                .filter(child => child.allowedRoles?.includes(currentRole))
                                .map(child => (
                                  <Link
                                    key={child.name}
                                    to={child.path || '#'}
                                    className={`
                                        flex items-center p-2 rounded-lg text-sm transition-colors duration-200
                                        ${linkClasses}
                                        ${
                                          activePath === child.path
                                            ? (isDarkMode ? "bg-indigo-700 text-white" : "bg-indigo-200 text-indigo-700")
                                            : ""
                                        }
                                    `}
                                  >
                                    <span className="ml-3">{child.name}</span>
                                  </Link>
                                ))}
                            </div>
                          )}
                        </div>
                      ))}

                </div>

                {/* Sidebar Footer/Status */}
                <div className={`p-4 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <p className={`text-sm opacity-75 transition-opacity duration-200 ${isSidebarCollapsed ? 'md:opacity-0' : 'md:opacity-75'}`}>
                        Status: <span className="text-green-500 font-medium">Active</span>
                    </p>
                    {/* Show only icon when collapsed */}
                    {isSidebarCollapsed && (
                        <p className="hidden md:block text-center text-green-500 font-medium text-xs">●</p>
                    )}
                </div>
            </div>
        </>
    );
};

export default Sidebar;