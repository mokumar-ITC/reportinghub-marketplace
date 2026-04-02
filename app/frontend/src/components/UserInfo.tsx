// // src/components/Navbar.tsx
// import React, { useState } from "react";
// // import { useMsal } from "@azure/msal-react";
// import { Avatar, Menu, MenuItem, IconButton, ListItemIcon, Divider } from "@mui/material";
// import Settings from "@mui/icons-material/Settings";
// import Logout from "@mui/icons-material/Logout";
// import Person from "@mui/icons-material/Person";

// const UserInfo: React.FC = () => {
    
//     // const { accounts, instance } = useMsal();
//     const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

//     // const user = accounts[0];
//     const open = Boolean(anchorEl);

//     const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
//         setAnchorEl(event.currentTarget);
//     };
//     const handleMenuClose = () => {
//         setAnchorEl(null);
//     };

//     // const handleLogout = () => {
//     //     instance.logoutRedirect();
//     // };
//     function stringToColor(string: string) {
//         let hash = 0;
//         let i;

//         for (i = 0; i < string.length; i++) {
//             hash = string.charCodeAt(i) + ((hash << 5) - hash);
//         }

//         let color = "#";
//         for (i = 0; i < 3; i++) {
//             const value = (hash >> (i * 8)) & 0xff;
//             color += ("00" + value.toString(16)).slice(-2);
//         }
//         return color;
//     }

//     return (
//         <div className="flex justify-end bg-gray-100">
//             <IconButton onClick={handleMenuOpen}>
//                 {/* <Avatar>{user?.name?.[0]}</Avatar> */}
//                 <Avatar sx={{ bgcolor: stringToColor(user?.name || "U") }}>
//                     {user?.name?.[0]}
//                 </Avatar>
//             </IconButton>
//             <Menu anchorEl={anchorEl} open={open} onClose={handleMenuClose}>
//                 <MenuItem>
//                     <ListItemIcon>
//                         <Person fontSize="small" />
//                     </ListItemIcon>
//                     {user?.name}
//                 </MenuItem>
//                 <MenuItem>
//                     <ListItemIcon>
//                         <Person fontSize="small" />
//                     </ListItemIcon>
//                     My account
//                 </MenuItem>
//                 <Divider />
//                 <MenuItem>
//                     <ListItemIcon>
//                         <Settings fontSize="small" />
//                     </ListItemIcon>
//                     Settings
//                 </MenuItem>
//                 <MenuItem onClick={handleLogout}>
//                     <ListItemIcon>
//                         <Logout fontSize="small" />
//                     </ListItemIcon>
//                     Logout
//                 </MenuItem>
//             </Menu>
//         </div>
//     );
// };

// export default UserInfo;
