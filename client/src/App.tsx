import { Routes, Route } from "react-router-dom"
import { Navbar } from "./components/Navbar.tsx"
import { Home } from "./pages/Home.tsx"
import { Results } from "./pages/Results.tsx"
import { CommunityPage } from "./pages/Community.tsx"
import { ThreadPage } from "./pages/Thread.tsx"
import { CreateThread } from "./pages/CreateThread.tsx"
import { CreateRespond } from "./pages/CreateRespond.tsx"
import { Login } from "./pages/Login.tsx"
import { Register } from "./pages/Register.tsx"
import { CreateCommunity } from "./pages/CreateCommunity.tsx"
import { ProfilePage } from "./pages/Profile.tsx"
import { SavedThreadsPage } from "./pages/SavedThreads.tsx"
import { AdminPage } from "./pages/Admin.tsx"
export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/results" element={<Results />} />
        <Route path="/community/:uuid" element={<CommunityPage />} />
        <Route path="/thread/:uuid" element={<ThreadPage />} />
        <Route path="/threads/create" element={<CreateThread />} />
        <Route path="/responds/create" element={<CreateRespond />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/communities/create" element={<CreateCommunity />} />
        <Route path="/profile/:id" element={<ProfilePage />} />
        <Route path="/saved" element={<SavedThreadsPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </div>
  )
}
