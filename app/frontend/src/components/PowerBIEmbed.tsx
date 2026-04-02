// PowerBIEmbed.tsx

import React, { useCallback, useEffect, useRef, useState } from 'react';
// Import Power BI types
import { models, Report, type IEmbedConfiguration } from 'powerbi-client';
import { exportReportEmbed, getDatasetHistoryAsync, getDatasetRefreshAsync, getReportInfoByNav, getUserInfoByEmailAsync, getReportEmbed, getRefreshTime } from '@/services/ReportService';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { Backdrop, CircularProgress, Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import type { IUserAccess } from '@/type/admin';
import { setDatasetId, setUserInfo } from '@/store/reportStore';
import { RefreshIcon, EditIcon, HistoryIcon, MoreVertIcon, DataObjectIcon, ShareIcon, DescriptionIcon, FullscreenIcon,PrintIcon } from "./Icons";
import PopupList from './PopupList';
import { useMsal } from "@azure/msal-react";
import SubscriptionDialog from './SubscriptionDialog';
import ReportShareDialog from './ReportShareDialog';
import Http from "../services/HttpService";
import { convertDatesToISTCheck, showToast, waitForStoredUser } from '@/lib/utils';
import { BookMarkedIcon, DeleteIcon } from 'lucide-react';
import { logAction } from '@/services/UserTracking';
import ExportFormatDialog from './ExportFormatDialog';
import SemanticScheduleDialog from './SemanticScheduleDialog';
interface PowerBIEmbedProps {
    reportId: string;
    navId: string;
    workspaceId: string;
}

const PowerBIEmbed: React.FC<PowerBIEmbedProps> = ({ reportId, navId, workspaceId }) => {
    
    console.log("PowerBIEmbed props:", { reportId, navId, workspaceId });
    const reportRef = useRef<HTMLDivElement>(null);
    const powerbi = (window as any)['powerbi'];
    const [bookmarks, setBookmarks] = useState([]);
    const [pages, setPages] = useState([]);
    const [reportName, setReportName] = useState("");
    const [reportDiscription, setReportDiscription] = useState("");
    const [reportType, setReportType] = useState(true);
    const [refeshTime, setRefeshTime] = useState("");
    const [datasetId, setDatasetIdState] = useState("");
    const [showSideNav,setShowSideNav] = useState(false)
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const reportStore = useSelector(
        (state: RootState) => state.report
    );
    const MSAL_RELOAD_KEY = "msal_login_reload_done";
    const { accounts } = useMsal();
    const [token, setToken] = useState<string | null>(null);
    // const [userToken, setUserToken] = useState<string | null>(null);
    const [userList, setUserList] = useState<any[]>([]);
    const userAccess: Partial<IUserAccess> = userList?.[0] ?? {};

    const [getmasterData, setmasterData] = useState<any>();
    const [user, setUser] = useState<any>(null);
    //for subscription dialog
    const [openSubscriptionDialog, setOpenSubscriptionDialog] = useState(false);
    const [openSemanticDialog, setOpenSemanticDialog] = useState(false);
    const [currrentPageName, setCurrentPageName] = useState<string>('');
    const [currentPageNumber, setCurrentPageNumber] = useState<string>('');
    const [openShareDialog, setOpenShareDialog] = useState(false);
    const reportShareUrl = `${window.location.origin}/report/${reportId}/${navId}/${workspaceId}`;
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open1 = Boolean(anchorEl);
    const [anchorE2, setAnchorE2] = useState<null | HTMLElement>(null);
    // const open2 = Boolean(anchorE2);
    const [editMode, setEditMode] = useState(false);
    const [openExport, setOpenExport] = useState(false);
    const authInProgressRef = useRef(false);
    const handleExport = (format: number) => {
        if (format === 1) ExportReport(1);
        if (format === 2) ExportReport(2);
        setOpenExport(false);
    }
    function parseErrorString(raw:any) {
    const statusMatch = raw.match(/Status:\s+(\w+)\s+\((\d+)\)/);
    const responseMatch = raw.match(/Response:\s+(\{.*?\})\s+RequestId:/);
    const requestIdMatch = raw.match(/RequestId:\s+([\w-]+)/);

    return {
        status: statusMatch ? Number(statusMatch[2]) : null,
        statusText: statusMatch ? statusMatch[1] : null,
        requestId: requestIdMatch ? requestIdMatch[1] : null,
        error: responseMatch ? JSON.parse(responseMatch[1]).error : null
    };
    }
    const isEffectiveIdentityError = (err: any): boolean => {
    const data =parseErrorString(err.response.data)
        
    return (
            data.error.message.toLowerCase().includes("requires effective identity")
        );
    };

    const loadUser = async () => {
    let finalUser: any = null;

    // ✅ MSAL login completed
    if (accounts && accounts.length > 0) {
        console.log("MSAL login detected → clearing auth flags");
        // 🔓 UNBLOCK everything
        authInProgressRef.current = false;
        localStorage.removeItem(MSAL_RELOAD_KEY);
    }

    // ✅ Load application user
    finalUser = await waitForStoredUser();

    if (!finalUser) {
        console.error("No application user found");
        return;
    }

    setUser(finalUser);
    setShowSideNav([1, 2].includes(finalUser.role));
};

    useEffect(() => {
        loadUser();
    }, []);
    
    useEffect(() => {
    if (!user) return;   // wait for loadUser()
    if (authInProgressRef.current) return; // ⛔ STOP
    const fetchToken = async () => {
            try {
                
                setLoading(true);
                //  if (accounts.length != 0) {
                //     try {
                //         const response = await instance.acquireTokenSilent({
                //             scopes: ["https://analysis.windows.net/powerbi/api/.default"],
                //             account: accounts[0],
                //         });
                //         setToken(response.accessToken);
                //         setLoading(false);
                        
                //     } catch (error) {
                //         console.warn("Silent token fetch failed, trying popup:", error);

                //         try {
                //             const response = await instance.acquireTokenPopup({
                //                 scopes: ["https://analysis.windows.net/powerbi/api/.default"],
                //             });
                //             setToken(response.accessToken);
                //         } catch (popupError) {
                //             console.error("Popup token fetch failed:", popupError);
                //         }
                //     }
            
                //  }
                // else{
                    const response = await Http.get("/v1/PBIManagement/getAccessToken");
                    setToken(response.data.accessToken);
                // }
                

            } catch (err) {
                setLoading(false)
                console.error("Token fetch failed:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchToken();
    }, [user]);   // runs ONLY after user is loaded
    const loadReport = useCallback(async () => {
        // ⛔ STOP EVERYTHING if MSAL login is happening
        if (authInProgressRef.current) {
            console.warn("Auth in progress → skipping loadReport");
            return;
        }

        if (!user || !token) {
            console.warn("User or token missing → skipping loadReport");
            return;
        }
                // Replace 'any' with the correct type if known, e.g., 'any[]' or a specific interface
                console.log("Loading report with:", { reportId, navId, workspaceId, user, token, getmasterData });
                let masterData: any;
                let userData: IUserAccess[] = [];
                if (reportStore.reportList.length != 0 || reportStore.navigatorItems.length != 0) {
                    reportStore.navigatorItems.forEach((item: any) => {
                        if (item.id === Number(navId)) {
                            masterData = item;
                            setmasterData(item);
                        }
                    });
                }
                else {
                    masterData = await getReportInfoByNav(navId);
                    setmasterData(masterData);
                }
                if (reportStore.setUserInfo.length == undefined) {
                    const resUserInfo = await getUserInfoByEmailAsync(user.email || '');
                    
                    userData = resUserInfo;
                    setUserList(resUserInfo);
                    dispatch(setUserInfo(resUserInfo));
                    console.log(reportStore.setUserInfo)
                    console.log("User Info from store 1:", userList);
                } else {
                    
                    userData = reportStore.setUserInfo;
                    setUserList(reportStore.setUserInfo);
                    console.log(reportStore.setUserInfo)
                    console.log("User Info from store:", userList);
                }
                
                if (masterData != "undefined" && userData.length != 0) {
                    try {
                        let response;
                        // if(accounts.length === 0){
                            response = await getReportEmbed(reportId,workspaceId, user.email, "Report", "nil"); // ← call your first API 
                            setReportName(response.data.ReportName)
                            setReportDiscription(response.data.ReportDiscription)
                            setReportType(!response.data.IsRlsEnabled);
                        // }
                        // else{
                        //     setReportName(masterData.name)
                        //     setReportDiscription(masterData.description)
                        // }
                        setDatasetIdState(masterData.datasetId != "" ? masterData.datasetId : null);
                        console.log("DatasetId:", masterData.datasetId)
                        const getRefreshLog = await getRefreshTime(reportId, workspaceId, user.userId);
                        const raw = getRefreshLog ? getRefreshLog?.data?.occurredOn : new Date();
                        
                        // If backend returns null → use current time
                        const occurredOn = raw ? new Date(raw) : new Date();

                        // Format IST date & time manually
                        const formatted =
                            occurredOn.getDate().toString().padStart(2, '0') + "-" +
                            (occurredOn.getMonth() + 1).toString().padStart(2, '0') + "-" +
                            occurredOn.getFullYear() + " " +
                            occurredOn.getHours().toString().padStart(2, '0') + ":" +
                            occurredOn.getMinutes().toString().padStart(2, '0') + ":" +
                            occurredOn.getSeconds().toString().padStart(2, '0');

                        setRefeshTime(formatted);
                        
                        console.log(occurredOn)
                        const embedParams = (response) as any;
                        dispatch(setDatasetId(masterData.datasetId));
                        let allowedPages = [];
                        if(masterData.ReportPageNumber != null && masterData.ReportPageNumber != ''){
                            allowedPages = masterData.ReportPageNumber.split(",");
                        }
                        const reportLoadConfig: IEmbedConfiguration = {
                            type: "report",
                            // tokenType: accounts.length === 0 ? models.TokenType.Embed : models.TokenType.Aad,
                            // accessToken: accounts.length === 0 ? embedParams.data.EmbedToken.Token : token,
                            // embedUrl: accounts.length === 0 ? embedParams.data.EmbedReport[0].EmbedUrl : masterData.embedUrl,
                            tokenType: models.TokenType.Embed,
                            accessToken: embedParams.data.EmbedToken.Token,
                            embedUrl: embedParams.data.EmbedReport[0].EmbedUrl,
                            permissions: models.Permissions.All,
                            pageName: allowedPages[0],
                            // datasetBinding: {

                            //     // datasetId: masterData.DatasetId,
                            //     paginatedReportBindings: [{
                            //         sourceDatasetId: masterData.sourceDatasetId,//"originalDatasetId",
                            //         targetDatasetId: masterData.targetDatasetId //datasetId,
                            //     }]
                            // },

                            // viewMode: models.ViewMode.View,
                            settings: {
                                personalBookmarksEnabled: true,//userList.length > 0 ? userAccess.showBookmark : false,
                                // bookmarksPaneEnabled: userData.length > 0 ? userData[0].showBookmark : false,
                                // personalBookmarksEnabled: userData.length > 0 ? userData[0].showBookmark : false,
                                bookmarksPaneEnabled: true,
                                panes: {
                                    bookmarks: {
                                        visible: true
                                    },
                                    filters: { visible: masterData.showFilterPane, },
                                    pageNavigation: {
                                        visible: showSideNav,
                                        position: 1
                                    },
                                },
                                // bars: {
                                //     statusBar: { visible: true }
                                // },
                                navContentPaneEnabled: showSideNav, //hide the left pane

                                persistentFiltersEnabled: true,
                                //    bookmarksPaneEnabled: true,
                            },
                        };

                        if (reportRef.current) {
                            const report: Report = powerbi.embed(reportRef.current, reportLoadConfig);
                            const renderTimeout = window.setTimeout(() => {
                            console.warn('render timeout, hiding loader to avoid stuck spinner');
                            setLoading(false);
                            }, 30000);
                            report.off('loaded');
                            report.on('loaded', async () => {
                                console.log('Report load successful');
                                console.log("Report loaded ✅");
                                logAction("View Report", workspaceId, reportId, user.userId || 0, user.organizationId || 0);
                                const pages:any = await report.getPages();
                                console.log("Report pages:", pages.map((p:any) => p.name));
                                console.log(masterData)
                                const allowedPages = masterData.reportPageNumber.split(",");
                                const allowedPageObjects = pages.filter((p:any) => allowedPages.includes(p.name));
                                setPages(allowedPageObjects);
                                });
                                report.on("pageChanged", function (event: any) {
                                const current = event.detail?.newPage;
                                console.log("Active Page:", current);
                                console.log("Current Page Name:", current?.name);
                                console.log("Current Page Display Name:", current?.displayName);
                                setCurrentPageNumber(current?.name); // Store selected page number
                                setCurrentPageName(current?.displayName);   // Store selected page
                            });


                            report.off('rendered');
                            report.on('rendered', async() => {
                                 clearTimeout(renderTimeout);
                                setLoading(false);
                                console.log('Report render successful -> hiding loader');
                            });

                            report.off('error');
                            report.on('error', (event: any) => {
                                setLoading(false)
                                const errorMsg = event.detail;
                                console.error('Power BI Embed Error:', errorMsg);
                            });
                        }


                        //}
                    } catch (err: any) {
                    setLoading(false);
                    console.error("Error loading embed info:", err);

                    const errorMessage =
                        err?.response?.data?.error?.message ??
                        err?.response?.data?.message ??
                        err?.message ??
                        "Unknown error";

                    if (isEffectiveIdentityError(err)) {
                        
                        // const choice = window.confirm(
                        //     "This report requires Microsoft authentication.\n\n" +
                        //     "Press OK to Logout\n" +
                        //     "Press Cancel to go Home"
                        // );

                        // if (choice) {
                        //     // ✅ LOGOUT
                        //     localStorage.clear();
                        //     localStorage.clear();

                        //     // MSAL logout (safe)
                        //     await instance.logoutRedirect({
                        //         postLogoutRedirectUri: "/login"
                        //     });
                        // } else {
                        //     // 🏠 GO HOME
                        //     window.location.href = "/";
                        // }
                        alert("This report requires Identity authentication with report. Please contact your administrator.");
                        window.location.href = "/";
                        return; // ⛔ ABSOLUTE STOP
                    }



                    // alert(`Error Details:\n${errorMessage}`);
                    alert(`Please contact your administrator. Error coming from Power BI service.`);
                    console.log(errorMessage)
                    window.location.href = "/";
                    }

                } else {
                    alert("You don't have access to view this report. Please contact your administrator.");
                }
            },[reportId, navId, workspaceId, user, token, reportStore, showSideNav, dispatch]);

    useEffect(() => {
        if (!token || !user) return;   // wait for both

        setLoading(true);
        loadReport();  // <-- Your full report load function
        return () => {
            try {
                if (reportRef.current) {
                    powerbi.reset(reportRef.current);
                }
            } catch (e) {
            /* ignore */
            setLoading(false);
            }
        };
    }, [token, user, reportId, navId, workspaceId, loadReport]);  // RUNS ONLY ONCE when both available

    

    // useEffect(() => {
    //     console.log("User 1" + accounts.length);
    //     setLoading(true);
    //     const fetchToken = async () => {
    //         if (accounts.length === 0) return;

    //         try {
    //             const response = await instance.acquireTokenSilent({
    //                 scopes: ["https://analysis.windows.net/powerbi/api/.default"],
    //                 account: accounts[0],
    //             });
    //             setUserToken(response.accessToken);
    //             setLoading(false);
    //         } catch (error) {
    //             console.warn("Silent token fetch failed, trying popup:", error);

    //             try {
    //                 const response = await instance.acquireTokenPopup({
    //                     scopes: ["https://analysis.windows.net/powerbi/api/.default"],
    //                 });
    //                 setUserToken(response.accessToken);
    //             } catch (popupError) {
    //                 console.error("Popup token fetch failed:", popupError);
    //             }
    //         }
    //     };

    //     fetchToken();
    // }, [instance, accounts, token]);
    
     
    const refreshDataset = async () => {
        logAction("Refresh Report", workspaceId, reportId, user.userId || 0, user.organizationId || 0);
        const getRefreshLog = await getRefreshTime(reportId, workspaceId, user.userId);
        const occurredOnRaw = getRefreshLog?.data?.occurredOn;

        // Treat the incoming datetime as IST, NOT UTC
        const occurredOn = occurredOnRaw
        ? new Date(occurredOnRaw + "+05:30")
        : new Date(); // fallback

        // Format in IST
        const formatted = occurredOn.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
        });

        setRefeshTime(formatted);

        //console.log('DatasetId:', reportStore.datasetid);
        if (reportStore.datasetid == null || reportStore.datasetid == '') {
            alert("DatasetId is not available for this report");
            return;
        }
        const response = await getDatasetRefreshAsync(reportStore.datasetid);
        if (response)
            alert("please wait for few minutes to complete the refresh operation for more details click on history button");

        setAnchorEl(null);

    };
    const historyDataset = async () => {
        setLoading(true);
        const apiResponse = await getDatasetHistoryAsync(reportStore.datasetid);
        //before setting the data
        const converted = convertDatesToISTCheck(apiResponse);
        console.log(converted);
        setData(converted)
        setLoading(false)
        handleOpen();
        setAnchorEl(null);
        //alert(response);
        //console.log('DatasetId:', reportStore.datasetid);
    };
    const AddNewBookmark = async () => {
        logAction("Add BookMark", workspaceId, reportId, user.userId || 0, user.organizationId || 0);
        if (!reportRef.current) return;
        
        const report = powerbi.get(reportRef.current) as Report;
        
        //this is not working right now 
        const state = await report.bookmarksManager.capture();
        const stateString = JSON.stringify(state);
        
        await Http.post<any>("/v1/Report/bookmark/create", {
            userId: user.userId,
            workspaceId: workspaceId,
            reportId: reportId,
            pageName: currrentPageName,
            pageNumber: currentPageNumber,
            bookmarkState: stateString,
            bookmarkName: "Bookmark " + (bookmarks.length + 1)  
            });
        
        setAnchorE2(null);
    };
    const DeleteBookmark = async (id:any) => {
        try {
            setLoading(true)
            await Http.delete<any>(`/v1/Report/bookmark/${id}/${user.userId}`);
            setLoading(false)
            setBookmarks(bookmarks.filter((b:any) => b.id !== id));
        } catch (err) {
            console.error("Failed to delete bookmark", err);
        }
    };

    // const LoadBookmark = async (b:any) => {
    //     if (!reportRef.current) return;
        
    //     const report = powerbi.get(reportRef.current) as Report;
    //     console.log("Loading bookmark:", b);
    //     
    //     await report.bookmarksManager.applyState(JSON.parse(b.bookmarkState));
    //     await report.setPage(b.pageNumber)
    //     setAnchorE2(null);
    // };
    const LoadBookmark = async (b: any) => {
        try {
            if (!reportRef.current) return;

            const report = powerbi.get(reportRef.current) as Report;
            // 1️⃣ Load Bookmark State (if you saved real state)
            if (b.bookmarkState) {
                const state = JSON.parse(b.bookmarkState);
                await report.bookmarksManager.applyState(state.state);
            }

            // 2️⃣ Get report pages
            const pages = await report.getPages();

            // 3️⃣ Find matching page
            const targetPage =
                pages.find(p => p.displayName === b.pageName) ||  // Title match
                pages.find(p => p.name === b.pageNumber) ;           // Page GUID (your case)

            if (!targetPage) {
                console.error("Page not found in report", b);
                return;
            }

            // 4️⃣ Switch to that page
            await report.setPage(targetPage.name);

            setAnchorE2(null);
        }
        catch (err) {
            console.error("Error loading bookmark:", err);
        }
    };



    const EditReport = async () => {
        logAction("Edit Report", workspaceId, reportId, user.userId || 0, user.organizationId || 0);
        setLoading(true);
        
        let masterData: any;
        if (reportStore.reportList.length != 0 || reportStore.navigatorItems.length != 0) {
            reportStore.navigatorItems.forEach((item: any) => {
            if (item.id === Number(navId)) {
                masterData = item;
                setmasterData(item);
            }
            });
        }
        else {
            masterData = await getReportInfoByNav(navId);
            setmasterData(masterData);
        }
        let response:any;
        if(accounts.length === 0){
            response = await getReportEmbed(reportId,workspaceId, user.email, "Report", "nil"); // ← call your first API 
        }
        const embedParams = (response) as any;
        //const report: Report = powerbi.embed(reportRef.current);
        const reportLoadConfig: IEmbedConfiguration = {
            type: "report",
            // tokenType: accounts.length === 0 ? models.TokenType.Embed : models.TokenType.Aad,
            // accessToken: accounts.length === 0 ? embedParams.data.EmbedToken.Token : token,
            // embedUrl: accounts.length === 0 ? embedParams.data.EmbedReport[0].EmbedUrl : masterData.embedUrl,
            tokenType: models.TokenType.Embed,
            accessToken: embedParams.data.EmbedToken.Token,
            embedUrl: embedParams.data.EmbedReport[0].EmbedUrl,
            permissions: models.Permissions.All,
            viewMode: models.ViewMode.Edit,   // ✅ Must enable Edit mode
            settings: {
                panes: {
                    filters: { visible: true },
                    pageNavigation: { visible: showSideNav},  // ✅ Show page list
                },
                // bars: {
                //     statusBar: { visible: true },
                // },
                navContentPaneEnabled: showSideNav      // ✅ REQUIRED to show page navigation panel
                
            }
        };


        if (reportRef.current) {
            const report: Report = powerbi.embed(reportRef.current, reportLoadConfig);
            const renderTimeout = window.setTimeout(() => {
            console.warn('render timeout, hiding loader to avoid stuck spinner');
            setLoading(false);
            }, 30000);
            report.off('loaded');
            report.on('loaded', () => {
                report.switchMode("edit"); // Switch to edit mode after loading
                setEditMode(true);
                console.log('Report load successful');
                setLoading(false);
                console.log(editMode)
                

            });

            report.off('rendered');
            report.on('rendered', () => {
                
                console.log('Report render successful');
                 clearTimeout(renderTimeout);
                                
                if (response.status != 200) {
                    alert("Error while fetching the embed details");
                    setLoading(false);
                    return;
                }
            });

            report.off('error');
            report.on('error', (event: any) => {
                
                const errorMsg = event.detail;
                console.error('Power BI Embed Error:', errorMsg);
            });
            // report.switchMode("edit");
        }
        // } catch (err: any) {
        //     console.error("API Error:", err);
        // }
    };
    const ExportReport = async (format:any) => {
        logAction("Report Export", workspaceId, reportId, user.userId || 0, user.organizationId || 0);
        setLoading(true);

        try {
            const ext  = format == 1 ? ".pdf" : ".png"
            const request = { format: format };
            
            const response: any = await exportReportEmbed(
                reportId,
                workspaceId ? workspaceId : "c0cb7599-ec65-415f-a845-cc8fc3062be6",
                request
            );
            setLoading(false)
            
            alert("Your report export is being processed. The download will start shortly if the export is successful.");

            if (response && response.status >= 200 && response.status < 300) {

                const contentType = response.headers?.["content-type"] || "application/pdf";

                const data = response.data;

                // Convert data to Blob
                const blob = data instanceof Blob ? data : new Blob([data], { type: contentType });

                // ----------------------------
                // 🔥 NEW: Validate file size
                // ----------------------------
                const sizeInBytes = blob.size ?? data?.byteLength ?? 0;
                const sizeInMB = sizeInBytes / (1024 * 1024);

                console.debug("ExportReport: file size (MB) =", sizeInMB);

                if (sizeInMB > 10) {
                    alert("Exported file is larger than 10 MB. Cannot process or download large files.");
                    return; // ⛔ STOP DOWNLOAD
                }
                // ----------------------------

                if (!sizeInBytes || sizeInBytes === 0) {
                    alert("Export completed but the downloaded file is empty (0 bytes).");
                }

                // Extract filename
                
                let filename = reportId+ext;
                const contentDisp = response.headers?.["content-disposition"] || response.headers?.["Content-Disposition"];

                if (contentDisp) {
                    const match = /filename\*=UTF-8''([^;\n]+)|filename="?([^;\n"]+)"?/i.exec(contentDisp);
                    if (match) {
                        filename = decodeURIComponent((match[1] || match[2]).replace(/['"]+/g, ""));
                    }
                }

                const url = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.setAttribute("download", filename);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
            }
            else if (response && response.status === 400) {
                let msg = "Export failed with status 400 (Bad Request).";

                if (response.data) {
                    try {
                        msg = typeof response.data === "string" ? response.data : JSON.stringify(response.data);
                    } catch {}
                }

                alert(msg);
            }
            else {
                const status = response?.status ?? "unknown";
                const statusText = response?.statusText ?? "";
                
                let msg = `Export failed with status ${status} ${statusText}`;

                if (response?.data) {
                    try {
                        msg += ` - ${typeof response.data === "string" ? response.data : JSON.stringify(response.data)}`;
                    } catch {}
                }

                alert(msg);
            }
        } catch (err: any) {
            console.error("ExportReport error:", err);
            const errMsg = err?.response?.data ?? err?.message ?? "Unknown error during export";
            alert(typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg));
        } finally {
            setLoading(false);
        }
    };


    const refreshREport = async () => {
        if (reportRef.current) {
            const report: Report = powerbi.get(reportRef.current) as Report;
            report.switchMode("view");
            setEditMode(false)
            //
            try {
                setLoading(true);
                logAction("Refresh Report", workspaceId, reportId, user.userId || 0, user.organizationId || 0);
                const getRefreshLog = await getRefreshTime(reportId, workspaceId, user.userId);
                const occurredOnRaw = getRefreshLog?.data?.occurredOn;

                // Treat the incoming datetime as IST, NOT UTC
                const occurredOn = occurredOnRaw
                ? new Date(occurredOnRaw + "+05:30")
                : new Date(); // fallback

                // Format in IST
                const formatted = occurredOn.toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false
                });

                setRefeshTime(formatted);

                await report.refresh();
                setLoading(false);
                // alert("Report refreshed successfully.");    
                showToast("Report refreshed successfully.");
            } catch (error:any) {
                setLoading(false)
                alert(error.detailedMessage ||"Error while refreshing the report. Please try again later.");    
            }
        }
        setAnchorEl(null);
    };

    const fullScreen = async () => {
        
        if (reportRef.current) {
            const report: Report = powerbi.get(reportRef.current) as Report;
            report.switchMode("view");
            setEditMode(false)
            await report.fullscreen();
        }
        setAnchorEl(null);

    }
    
    const PrintReport= async () => {
        logAction("Report Print", workspaceId, reportId, user.userId || 0, user.organizationId || 0);
        if (reportRef.current) {
            const report: Report = powerbi.get(reportRef.current) as Report;
            report.switchMode("view");
            setEditMode(false);
            await report.print();
        }
        setAnchorEl(null);
    }

    const EnableBookMark = async (event: React.MouseEvent<HTMLElement>) => {
    try {
        // 🔥 Prevent re-opening if already open
        if (anchorE2) return;

        // Open dropdown
        setAnchorE2(event.currentTarget);
        setLoading(true)
        // Fetch stored bookmarks
        const response = await Http.get<any>(`/v1/Report/bookmark/${user.userId}/${reportId}`);
        setLoading(false)
        setBookmarks(response.data);
    } catch (error) {
        console.error("Error loading bookmarks", error);
    }
};


    

    const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (anchorEl) {
            // if menu is already open, close it
            setAnchorEl(null);
        } else {
            // if closed, open it
            setAnchorEl(event.currentTarget);
        }
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleNavigation = async (pageName: string, displayName:string) => {
        if (reportRef.current) {
            try {
                const report: Report = powerbi.get(reportRef.current) as Report;
                await report.setPage(pageName);
                setCurrentPageName(displayName);
                setCurrentPageNumber(pageName);

            } catch (error) {
                console.error("Navigation error:", error);
            }
        }
    };


    return (
        <div className="embed-container">
            
            <div
            className="
                flex items-center justify-between
                bg-gray-50 border-b border-gray-300 
                p-3 sticky top-0
                z-20
            "
            >

            {/* LEFT SIDE : Report Name + Description */}
            <div className="flex flex-col">
                <span className="text-lg font-semibold text-gray-900">
                    {reportName}
                </span>
                <span className="text-sm text-gray-500 -mt-1">
                    {reportDiscription}
                </span>
                <span className="text-sm text-gray-500 -mt-1">
                    {refeshTime}
                </span>
            </div>

            {/* RIGHT SIDE : All your existing icons */}
            <div className="flex items-center space-x-4">
                <IconButton color="primary" onClick={refreshREport}>
                    <RefreshIcon />
                </IconButton>
                {userAccess.showEdit && (
                    <IconButton color="primary" onClick={EditReport}>
                        <EditIcon />
                    </IconButton>
                )}

                <IconButton color="primary" onClick={fullScreen}>
                    <FullscreenIcon />
                </IconButton>

                <IconButton color="primary" onClick={PrintReport}>
                    <PrintIcon />
                </IconButton>

                {userAccess.showBookmark && (
                    <IconButton
                    color="primary"
                    onClick={(e) => EnableBookMark(e)}
                    >
                        <BookMarkedIcon />
                    </IconButton>
                )}
                

                <IconButton color="inherit" aria-label="Menu" onClick={handleMenuOpen} aria-controls={open1 ? "report-menu" : undefined} aria-haspopup="true" aria-expanded={open1 ? "true" : undefined}>
                <MoreVertIcon />
                    <Menu id="report-menu" anchorEl={anchorEl} open={open1} onClose={handleMenuClose} PaperProps={{ sx: { width: 250, borderRadius: 2 }, }}>
                        <Typography variant="subtitle2" sx={{ px: 2, pt: 1, color: "gray" }}> REPORT OPTIONS </Typography>
                        <MenuItem onClick={()=> refreshREport()}> <ListItemIcon>
                        <RefreshIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>Refresh Report</ListItemText>
                        </MenuItem>
                        <MenuItem onClick={()=> fullScreen()}> <ListItemIcon>
                        <FullscreenIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>Full Screen</ListItemText>
                        </MenuItem> 
                        {userAccess?.shareReport && (
                        <MenuItem onClick={()=> setOpenShareDialog(true)}> <ListItemIcon>
                        <ShareIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>Report Sharing</ListItemText>
                        </MenuItem> )} 
                        {userAccess.exportReport && reportType && (
                        <MenuItem onClick={() => setOpenExport(true)}>
                        <ListItemIcon>
                            <DescriptionIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>Report Export</ListItemText>
                        </MenuItem> )} 
                        {userAccess.showEdit && (
                        <MenuItem onClick={()=> EditReport()}> <ListItemIcon>
                        <EditIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>Edit Report</ListItemText>
                        </MenuItem> )}
                        {userAccess.scheduleReport && datasetId && (
                            <MenuItem onClick={() => { 
                            /* open popup */ 
                            setOpenSubscriptionDialog(true); 
                            }} > 
                                <ListItemIcon>
                                    <DescriptionIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText>Report Subscription</ListItemText>
                            </MenuItem>
                        )}
                        
                        <Divider /> 
                        {userAccess.showDatasetPane && (
                        <MenuItem onClick={()=> refreshDataset()}> <ListItemIcon>
                        <DataObjectIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>Refresh Semantic Model</ListItemText>
                        </MenuItem> )}
                        {userAccess.scheduleSemantic && (
                            <MenuItem onClick={() => { 
                            /* open popup */ 
                            setOpenSemanticDialog(true); 
                            }} > 
                                <ListItemIcon>
                                    <DescriptionIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText>Schedule Semantic</ListItemText>
                            </MenuItem>
                        )}
                        <MenuItem onClick={()=> historyDataset()}> <ListItemIcon>
                        <HistoryIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>HIstory</ListItemText>
                        </MenuItem>
                    </Menu>
                </IconButton>
                            
                <Menu
                    id="bookmark-menu"
                    anchorEl={anchorE2}
                    open={Boolean(anchorE2)}
                    onClose={() => setAnchorE2(null)}
                >
                    {bookmarks.length > 0 ? (
                        bookmarks.map((b: any) => (
                            <MenuItem
                                key={b.id}
                                sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
                            >
                                <span onClick={() => LoadBookmark(b)} style={{ flex: 1, cursor: "pointer" }}>
                                    {b.pageName || "Saved Bookmark"}
                                </span>

                                {/* DELETE ICON BUTTON */}
                                <DeleteIcon
                                    onClick={(e) => {
                                        e.stopPropagation(); // prevent LoadBookmark click
                                        DeleteBookmark(b.id);
                                    }}
                                    style={{ cursor: "pointer", color: "red" }}
                                />
                            </MenuItem>
                        ))
                    ) : (
                        <MenuItem disabled>No bookmarks found</MenuItem>
                    )}

                    <MenuItem onClick={AddNewBookmark}>
                        ➕ Add Bookmark
                    </MenuItem>
                </Menu>
                <SubscriptionDialog
                open={openSubscriptionDialog}
                onClose={() => setOpenSubscriptionDialog(false)}
                workspaceId={workspaceId}   // set this as needed
                reportId={reportId}         // set this as needed
                updatedBy={user?.name || user?.fullName || "Unknown User"}       // set this as needed
                action= "create"         // set this as needed
                shareLink= {reportShareUrl}         // set this as needed
                userId={user?.userId || 0}
                OrganizationId={user?.organizationId || 0}
                />
                <ReportShareDialog
                    open={openShareDialog}
                    onClose={() => setOpenShareDialog(false)}
                    shareUrl={reportShareUrl}
                    onSend={async (emails, message) => {
                        try {
                            await Http.post("/v1/Report/report-share", {
                                workspaceId: workspaceId,         // GUID
                                reportId: reportId,               // GUID
                                toEmail: emails,                 // MUST be array
                                message: message,
                                sharedBy: user?.name || user?.fullName || "Unknown User",
                                shareUrl: reportShareUrl
                            });
                            logAction("Report Sharing", workspaceId, reportId, user.userId || 0, user.organizationId || 0);
                            alert("Email sent successfully!");
                        } catch (err) {
                            console.error("❌ Share API failed:", err);
                            alert("Failed to send email");
                        }
                    }}
                    />
                <ExportFormatDialog
                open={openExport}
                onClose={() => setOpenExport(false)}
                onSelect={handleExport}
                />
                <SemanticScheduleDialog
                open={openSemanticDialog}
                onClose={() => {
                    setOpenSemanticDialog(false);
                }}
                workspaceId={workspaceId}
                datasetId={datasetId}   // 👈 AUTO-FILLED
                action={"create"}
                // id={editData?.id}
                userId={user?.userId ?? 0}
                OrganizationId={user?.organizationId ?? 0}
                />

                {/* <Button variant="contained" onClick={refreshDataset}>
                    Refresh
                </Button>
                <Button variant="contained" onClick={historyDataset}>
                    History
                </Button> */}
                </div>
            </div>

            
            {/* ================== EDIT MODE PAGE NAVIGATION ================== */}
            {!showSideNav && (
                // <div className="bg-gray-100 border-b border-gray-300 sticky top-[60px] z-[5000] relative shadow-sm">
                    <div className="bg-gray-100 border-b border-gray-300 sticky top-[60px] z-10 shadow-sm">

                    <nav className="flex overflow-x-auto space-x-4 px-4 py-2 justify-start">
                        {pages.map((page:any) => (
                            <button
                                key={page.name}
                                onClick={() => handleNavigation(page.name, page.displayName)}
                                className={`px-4 py-2 whitespace-nowrap rounded-md border shadow-sm
                                    ${currentPageNumber === page.name
                                        ? "bg-blue-500 text-white border-blue-600"      // selected
                                        : "bg-white hover:bg-blue-100 border-gray-300"  // not selected
                                    }
                                `}
                                >
                                {page.displayName}
                            </button>
                        ))}
                    </nav>
                </div>
            )}

            <div ref={reportRef} style={{ height: '100vh', width: '100%' }} />


                <PopupList
                    open={open}
                    onClose={handleClose}
                    title="Refresh History"
                    data={data}
                    loading={loading}
                />
                <Backdrop open={loading} sx={{ color: "#fff", zIndex: 9999 }}>
                    <CircularProgress color="inherit" />
                </Backdrop>
            </div>
            
    );
};

export default PowerBIEmbed;


