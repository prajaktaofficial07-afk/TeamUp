import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SearchProvider } from "./context/SearchContext";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import ProfileSetup from "./pages/ProfileSetup";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import MyProfile from "./pages/MyProfile";
import BrowseProjects from "./pages/BrowseProjects";
import CreateProject from "./pages/CreateProject";
import ProjectDetails from "./pages/ProjectDetails";

function App() {
  return (
    <SearchProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile-setup" element={<ProfileSetup />} />
          
          {/* Protected Dashboard Routes */}
          <Route path="/" element={<DashboardLayout><Dashboard /></DashboardLayout>} />
          <Route path="/dashboard" element={<DashboardLayout><Dashboard /></DashboardLayout>} />
          <Route path="/profile" element={<DashboardLayout><MyProfile /></DashboardLayout>} />
          <Route path="/browse" element={<DashboardLayout><BrowseProjects /></DashboardLayout>} />
          <Route path="/create-project" element={<DashboardLayout><CreateProject /></DashboardLayout>} />
          <Route path="/projects/:id" element={<DashboardLayout><ProjectDetails /></DashboardLayout>} />
        </Routes>
      </BrowserRouter>
    </SearchProvider>
  );
}

export default App;