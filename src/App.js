import React from "react";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import Navbar from "./components/Navbar";
import AuthProvider from "./context/AuthContext";
import { warmUpBackend } from "./utils/coldStarts";
import Footer from "./components/Footer";

function App() {
  React.useEffect(() => {
    warmUpBackend();
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex flex-1 flex-col">
            <AppRoutes />
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
