import { useEffect, useRef, useState } from "react";
import Http from "../services/HttpService";
import { waitForStoredUser } from "@/lib/utils";

interface DropdownProps {
    isDarkMode: boolean;
}
const EditTheme = ({ isDarkMode }:DropdownProps) => {
  const [selectedOrgId, setSelectedOrgId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [logo, setLogo] = useState(null);
  const [preview, setPreview] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [user, setUser] = useState<any>(null);
      


  const loadUser = async () => {
          let finalUser: any = null;
  
          // ✔ Case 1: MSAL user available
          // if (accounts && accounts[0]) {
          //     finalUser = accounts[0];
          //     setUser(finalUser);
          // }
          // else {
              // ✔ Case 2: Wait until localStorage loads
              finalUser = await waitForStoredUser();
              setUser(finalUser);
              setSelectedOrgId(finalUser.organizationId)
              loadOrgDetails(finalUser.organizationId)
          // }
  
          console.log("Final Loaded User:", finalUser);
  
      
      };
  useEffect(() => {
    
    loadUser();
  }, []);
  const loadOrgDetails = async (orgId:any) => {
    if (!orgId) return;

    const response = await Http.get(`v1/organizations/${orgId}`);
    const data = response.data;
    setCompanyName(data.name);
    setPreview(`${import.meta.env.VITE_API_URL}${data.logoUrl}`);
    console.log(preview)
  };

  const handleLogoChange = (e:any) => {
    const file = e.target.files[0];
    setLogo(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: any) => {
  e.preventDefault();

  if (!logo) {
    alert("Please select a logo file");
    return;
  }

  const formData = new FormData();
  formData.append("File", logo);   // IMPORTANT: must match backend property name

  try {
    await Http.put(
      `/v1/organizations/${selectedOrgId}/upload-logo`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    console.log("Logo uploaded successfully", isDarkMode);

    alert("Theme Updated Successfully!");
  } catch (err) {
    console.error(err);
    alert("Error uploading logo");
  }
};


  return (
    <div className="p-6 max-w-3xl">
      <h2 className="text-xl font-bold mb-4">Edit Theme</h2>

      {user && (
        <form onSubmit={handleSubmit} className="mt-6">

          {/* Company Name */}
          <label className="font-medium">Company Name</label>
          <input
            type="text"
            className="border p-2 rounded w-full my-2"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />

          
          {/* Logo Upload */}
          <label className="font-medium block mb-1">Upload Logo</label>

            <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleLogoChange}
            className="hidden"
            />

            <button
            type="button"
            onClick={() => fileInputRef.current!.click()}
            className="bg-black text-white px-4 py-2 rounded"
            >
            Choose Logo
            </button>



          {/* Logo Preview */}
          {preview && (
            <div className="mt-3">
              <p className="text-sm mb-1">Preview:</p>
              <img
                src={preview}
                alt="logo preview"
                height={100}
                width={100}
                className="border rounded p-2"
              />
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="mt-4 bg-black text-white px-4 py-2 rounded"
          >
            Save Changes
          </button>
        </form>
      )}
    </div>
  );
};

export default EditTheme;
