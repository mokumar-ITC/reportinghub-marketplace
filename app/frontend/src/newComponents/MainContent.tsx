// ====================================================================
// --- 5. MainContent Component (Would typically be in 'MainContent.tsx')
// ====================================================================

// Define a type for the MainContent props
interface MainContentProps {
    isDarkMode: boolean;
}

const MainContent = ({ isDarkMode }: MainContentProps) => {
  const textClasses = isDarkMode ? "text-gray-200" : "text-gray-800";
  const cardClasses = isDarkMode 
    ? "bg-gray-800 shadow-xl border border-gray-700" 
    : "bg-white shadow-lg border border-gray-100";
  const inputClasses = isDarkMode 
    ? "bg-gray-700 border-gray-600 text-white" 
    : "bg-gray-50 border-gray-300 text-gray-900";

  // Define a type for the Card props
  interface CardProps {
      title: string;
      children: React.ReactNode;
  }

  const Card = ({ title, children }: CardProps) => (
    <div className={`p-6 rounded-xl ${cardClasses} transition-colors duration-300 h-full`}>
      <h3 className={`text-xl font-semibold mb-3 text-indigo-500`}>{title}</h3>
      <div className={textClasses}>{children}</div>
    </div>
  );

  const TableExample = () => (
    <div className="overflow-x-auto rounded-lg border">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className={isDarkMode ? "bg-gray-700 text-gray-50" : "bg-gray-100 text-gray-700"}>
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Project</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Due Date</th>
                </tr>
            </thead>
            <tbody className={isDarkMode ? "bg-gray-800 divide-y divide-gray-700" : "bg-white divide-y divide-gray-200"}>
                {['Alpha', 'Beta', 'Gamma'].map((name) => (
                    <tr key={name} className="hover:bg-indigo-500/5 transition-colors duration-200">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{name} Phase</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100">Completed</span></td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm opacity-70">2024-10-25</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
  );
  
  const FormExample = () => (
    <form className="space-y-4">
      <div>
        <label className={`block text-sm font-medium mb-1 ${textClasses}`}>Username</label>
        <input 
          type="text" 
          placeholder="Enter username"
          className={`w-full p-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 ${inputClasses}`}
        />
      </div>
      <div>
        <label className={`block text-sm font-medium mb-1 ${textClasses}`}>Feedback</label>
        <textarea 
          rows={3} // Changed to number type for rows prop
          placeholder="Your comments..."
          className={`w-full p-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 ${inputClasses}`}
        ></textarea>
      </div>
      <button type="submit" className="w-full py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200">
        Submit Form
      </button>
    </form>
  );


  return (
    <main className="min-h-screen pt-20 pb-20 p-4 md:p-8 flex-grow">
      <h1 className={`text-3xl md:text-4xl font-extrabold mb-6 ${textClasses}`}>Welcome to the Responsive Dashboard</h1>
      <p className={`mb-8 opacity-75 ${textClasses}`}>
        This layout adapts seamlessly from mobile phones to large desktops. Try resizing your browser!
      </p>

      {/* Grid Layout for UI Elements */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card title="Quick Overview">
          <p>This area is perfect for key performance indicators (KPIs) or status summaries. The grid adapts automatically to screen size.</p>
          <p className="mt-3 text-2xl font-bold text-indigo-400">4,500 <span className="text-sm opacity-70">Active Users</span></p>
        </Card>
        <Card title="Data Input Form">
          <FormExample />
        </Card>
        <Card title="Example Table">
            <TableExample />
        </Card>
      </div>
      
      {/* Expanded Section for Long Content */}
      <div className="mt-10">
        <h2 className={`text-2xl font-bold mb-4 ${textClasses}`}>Detailed Section</h2>
        <div className={`p-6 rounded-xl ${cardClasses} transition-colors duration-300`}>
          <p className="mb-4 opacity-75">
            This section holds longer content, demonstrating the scrolling behavior of the main area while the header and footer remain fixed. 
            On desktop, this content shifts right when the sidebar is present.
          </p>
          <div className="h-64 flex items-center justify-center border-2 border-dashed border-indigo-400 rounded-lg opacity-50">
            Placeholder for Charts or Complex UI
          </div>
        </div>
      </div>
      
    </main>
  );
};
export default MainContent;