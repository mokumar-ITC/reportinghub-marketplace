// export default AppRoutes;
import React from "react";
import { Routes, Route } from "react-router-dom";
import About from "../pages/About";
import Reports from "../pages/Reports";
import Admin from "../pages/Admin";
import Useraccess from "../pages/UserMangement";
import NotFound from "../pages/NotFound";
import ErrorPage from "../pages/ErrorPage";
import FabricCapacityManager from "../pages/FabricCapacityManager"
import SubscriptionManager from "@/pages/SubscriptionManager";
import AboutUs from "@/pages/AboutUs";
import EditThemePage from "@/pages/EditThemePage";
import UserSubscriptionPage from "@/pages/UserSubscriptionPage";
import SubscriptionPlans from "@/pages/SubscriptionPlans";
import OrgSubscriptionManager from "@/pages/OrgSubscriptionManager";
import UserTrackingManager from "@/pages/UserTrackingManager";
import RolesManagement from "@/pages/RolesManagement";
import UserManage from "@/pages/UserManage";
import SemanticSchedulerManager from "@/pages/SemanticSchedulerManager";
import FabricCapacityReport from "@/pages/FabricCapacityReport";
import ApplicationAdministrator from "@/pages/ApplicationAdministrator";

interface AppRoutesProps {
    isDarkMode: boolean;
}
const AppRoutes: React.FC<AppRoutesProps> = ({ isDarkMode }) => {
  // In real app, get these from Redux/Auth Context
  // const isAuthenticated = true; // Replace with auth state
  // const userRole = "Admin"; // Replace with logged-in user role
  return (
    <Routes>
      {/* <Route path="/" element={<MainContent isDarkMode={isDarkMode}/>} /> */}
      <Route path="/" element={<AboutUs isDarkMode={isDarkMode}/>} />
      <Route path="/report/:reportId/:navId/:workspaceId" element={<Reports />} />
      <Route path="/report/:reportId" element={<Reports />} />
      <Route path="/useraccess" element={<Useraccess isDarkMode={isDarkMode}/>} />
      <Route path="/about" element={<About />} />s
      <Route path="/setting" element={<EditThemePage isDarkMode={isDarkMode}/>} />
      <Route path="/report" element={<Reports />} />
      <Route path="/error" element={<ErrorPage />} />
      <Route path="/admin" element={<Admin isDarkMode={isDarkMode}/>}></Route>
      <Route path="/pbicapacity" element={<FabricCapacityManager isDarkMode={isDarkMode}/>}></Route>
      <Route path="/subcription" element={<SubscriptionManager isDarkMode={isDarkMode}/>}></Route>
      <Route path="/semantic-scheduler" element={<SemanticSchedulerManager isDarkMode={isDarkMode}/>}></Route>
      <Route path="/active-subcriptions" element={<UserSubscriptionPage/>}></Route>
      <Route path="/subcriptions-plan" element={<SubscriptionPlans isDarkMode={isDarkMode}/>}></Route>
      <Route path="/organisation-sub" element={<OrgSubscriptionManager isDarkMode={isDarkMode}/>}></Route>
      <Route path="/user-tracking" element={<UserTrackingManager isDarkMode={isDarkMode}/>}></Route>
      <Route path="/fabric-capacity" element={<FabricCapacityReport />}></Route>
      <Route path="/roleaccess" element={<RolesManagement isDarkMode={isDarkMode}/>}></Route>
      <Route path="/users" element={<UserManage isDarkMode={isDarkMode}/>}></Route>
      <Route path="*" element={<NotFound />} />
      <Route path="/application-administrator" element={<ApplicationAdministrator isDarkMode={isDarkMode}/>} />
    </Routes>
  );
};

export default AppRoutes;
