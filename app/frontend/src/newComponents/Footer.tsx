// ====================================================================
// --- 6. Footer Component (Would typically be in 'Footer.tsx')
// ====================================================================

// Define a type for the Footer props
interface FooterProps {
    isDarkMode: boolean;
}

const Footer = ({ isDarkMode }: FooterProps) => {
  const commonClasses = isDarkMode 
    ? "bg-gray-800 text-gray-400 border-t border-gray-700" 
    : "bg-white text-gray-500 border-t border-gray-200";

  return (
    <footer className={`fixed bottom-0 left-0 right-0 h-14 z-50 flex items-center justify-center text-sm transition-colors duration-300 ${commonClasses}`}>
      &copy; {new Date().getFullYear()} Reporting POC. All rights reserved.
    </footer>
  );
};

export default Footer;
