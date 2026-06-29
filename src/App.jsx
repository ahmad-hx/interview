import { BrowserRouter, Routes, Route } from "react-router-dom";

import ResumeUpload from "./pages/ResumeUpload";
import RoleSelect from "./pages/RoleSelect";
import ATSScore from "./pages/ATSScore";
import Interview from "./pages/Interview";
import Feedback from "./pages/Feedback";
import FinalVerdict from "./pages/FinalVerdict";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ResumeUpload />} />
        <Route path="/roles" element={<RoleSelect />} />
        <Route path="/ats-score" element={<ATSScore />} />
        <Route path="/interview" element={<Interview />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/final-verdict" element={<FinalVerdict />} />
      </Routes>
    </BrowserRouter>
  );
}