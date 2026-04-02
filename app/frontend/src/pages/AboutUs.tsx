// ====================================================================
// --- Dashboard Component (Same style as MainContent)
// ====================================================================

interface DashboardProps {
  isDarkMode: boolean;
}

const AboutUs = ({ isDarkMode }: DashboardProps) => {
  const textColor = isDarkMode ? "text-gray-200" : "text-gray-800";
  const cardClasses = isDarkMode
    ? "bg-gray-800 shadow-xl border border-gray-700"
    : "bg-white shadow-lg border border-gray-100";

  return (
    <main className="min-h-screen pt-20 pb-20 p-4 md:p-8 flex-grow">

      {/* ================================
          Headline Box – Reporting POC Intro
         ================================ */}
      <div
        className={`max-w-4xl mx-auto p-8 rounded-2xl text-center ${cardClasses} transition-all duration-300`}
      >
        <h1 className="text-3xl md:text-4xl font-extrabold text-indigo-500 mb-4">
          Reporting POC – Introduction
        </h1>

        <p className={`text-lg leading-relaxed ${textColor} opacity-90`}>
          This Reporting Proof-of-Concept showcases how Power BI can empower
          teams with instant data visibility, interactive dashboards, and
          real-time decision-making. With our setup, reports can be securely
          shared across the organization—even with users who don’t have a Power
          BI license—using embedded analytics. This makes data more accessible,
          improves transparency, and helps departments collaborate better.
        </p>

        <p className={`mt-4 text-lg ${textColor} opacity-90`}>
          By centralizing your insights into one unified reporting hub, your
          teams save time, eliminate manual Excel work, and gain confidence in
          accurate, always-up-to-date information. The Power BI embedding
          experience lets you view dashboards smoothly inside your application,
          without switching tools.
        </p>
      </div>


      
      {/* ================================
          Benefits Section
         ================================ */}
      <div className="mt-12">
        <h2 className={`text-2xl font-bold mb-4 ${textColor}`}>
          Key Benefits of Power BI Embedded
        </h2>

        <div className={`p-6 rounded-xl ${cardClasses}`}>
          <ul className={`list-disc pl-6 space-y-3 ${textColor}`}>
            <li>Share reports with unlimited users, even without a Power BI license.</li>
            <li>Fully secure authentication using Azure AD.</li>
            <li>Highly interactive dashboards embedded directly inside your application.</li>
            <li>No need to switch between portals—everything loads inside your system.</li>
            <li>Centralized reporting reduces Excel manual work and version confusion.</li>
            <li>Great for non-technical users who need insights quickly.</li>
          </ul>
        </div>
      </div>

    </main>
  );
};

export default AboutUs;
