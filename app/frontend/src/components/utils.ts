// utils.ts
import { iconMap} from "./Icons";

export const resolveIcon = (iconString: string): React.ElementType => {
  // API might send "<Description />" → we just need "Description"
  const cleanName = iconString.replace(/[<>/]/g, "").trim();
  return iconMap[cleanName]; // fallback to Description
};
