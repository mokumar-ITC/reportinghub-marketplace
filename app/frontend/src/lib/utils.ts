import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function convertLocalTimeToUtcIso(timeInput: string): string {
  const now = new Date();
  let hours = 0;
  let minutes = 0;

  // Handle "8:30 AM" or "8:30 PM"
  if (timeInput.toUpperCase().includes("AM") || timeInput.toUpperCase().includes("PM")) {
    const [time, modifierRaw] = timeInput.trim().split(" ");
    const modifier = modifierRaw?.toUpperCase() || "";
    [hours, minutes] = time.split(":").map(Number);

    if (modifier === "PM" && hours < 12) hours += 12;
    if (modifier === "AM" && hours === 12) hours = 0;
  } 
  // Handle "20:30" or "08:30"
  else {
    [hours, minutes] = timeInput.split(":").map(Number);
  }

  // Build local datetime
  const localDateTime = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours,
    minutes
  );

  // Convert to UTC ISO format
  return localDateTime.toISOString();
}

export const waitForStoredUser = async () => {
      return new Promise((resolve) => {
        const check = () => {
          const sUser = localStorage.getItem("app_user")? localStorage.getItem("app_user") : localStorage.getItem("app_user");
          if (sUser && sUser !== "{}") {
            resolve(JSON.parse(sUser));
            return;
          }

          // Try again after 200ms
          setTimeout(check, 200);
        };

        check();
      });
    };
export const showToast = (message:any, duration = 3000) => {
    const toast = document.createElement("div");

    toast.innerText = message;
    toast.style.position = "fixed";
    toast.style.top = "20px";        // ⬆️ TOP instead of bottom
    toast.style.left = "50%";        // center horizontally
    toast.style.transform = "translateX(-50%)";
    toast.style.background = "#323232";
    toast.style.color = "white";
    toast.style.padding = "12px 18px";
    toast.style.borderRadius = "8px";
    toast.style.fontSize = "14px";
    // toast.style.zIndex = 9999;
    // toast.style.opacity = 1;
    toast.style.transition = "opacity 0.5s ease";

    document.body.appendChild(toast);

    // Auto disappear
    setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 500);
    }, duration);
}

export const convertDatesToISTCheck=(obj: any): any=> {
  const isIsoDate = (value: any) =>
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value); // detect ISO date

  const convertToIST = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  if (Array.isArray(obj)) {
    return obj.map(item => convertDatesToISTCheck(item));
  }

  if (obj !== null && typeof obj === "object") {
    const newObj: any = {};
    for (const key of Object.keys(obj)) {
      const value = obj[key];

      if (isIsoDate(value)) {
        newObj[key] = convertToIST(value);
      } else {
        newObj[key] = convertDatesToISTCheck(value); // recursive
      }
    }
    return newObj;
  }

  return obj;
}

