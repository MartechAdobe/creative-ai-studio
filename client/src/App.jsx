
import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import Overview from "./pages/Overview";
import MyProjects from "./pages/MyProjects";
import VideoStudio from "./pages/VideoStudio";
import CreativeAssets from "./pages/CreativeAssets";
import AIGeneration from "./pages/AIGeneration";
import Settings from "./pages/Settings";
import ClipEditorPage from "./pages/ClipEditorPage";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Overview />} />
        <Route path="/projects" element={<MyProjects />} />
        <Route path="/video-studio" element={<VideoStudio />} />
        <Route path="/creative-assets" element={<CreativeAssets />} />
        <Route path="/ai-generation" element={<AIGeneration />} />
        <Route path="/settings" element={<Settings />} />
         </Route>

  {/* Full-screen editor */}
  <Route
    path="/video-studio/editor/:clipId"
    element={<ClipEditorPage />}
  />
        <Route path="*" element={<Navigate to="/" replace />} />
    
    </Routes>
  );
}



