import {
  Route,
  Routes
} from "react-router-dom";
import Home from "./pages/Home";
import HtsTransfer from "./pages/HtsTransfer";
import HbarTransfer from "./pages/HbarTransfer";
import ErcTransfer from "./pages/ErcTransfer";
import Portfolio from "./pages/Portfolio";

export const NAV_LINKS = [
  { label: "Home", path: "/" },
  { label: "HTS Transfer", path: "/hts" },
  { label: "HBAR Transfer", path: "/hbar" },
  { label: "ERC Transfer", path: "/erc" },
  { label: "Portfolio", path: "/portfolio" },
];

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/hts" element={<HtsTransfer />} />
      <Route path="/hbar" element={<HbarTransfer />} />
      <Route path="/erc" element={<ErcTransfer />} />
      <Route path="/portfolio" element={<Portfolio />} />
    </Routes>
  )
}
