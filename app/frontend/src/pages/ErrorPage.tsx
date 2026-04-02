import React from "react";

const ErrorPage: React.FC = () => {
  return (
    <div style={{ textAlign: "center", marginTop: "20%" }}>
      <h1>⚠️ Authentication Error</h1>
      <p>We could not sign you in. Please try again later.</p>
    </div>
  );
};

export default ErrorPage;
