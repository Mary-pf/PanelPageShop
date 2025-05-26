import Dashboard from "./components/Dashboard";
import './assets/css/style.css';
import { CartProvider } from "./context/CartContext";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import Home from "./pages/Home";
import CognitiveMap from "./pages/CognitiveMap";
import Courses from "./pages/Courses";
import Shop from "./components/Shop";
import Key from "./pages/Key";
import VIP from "./pages/Vip";
import WalletRecharge from "./pages/WalletRecharge";
import UserSettings from "./layout/UserSettings";
import SmartChat from "./pages/SmartChat";

const App = () => {
  return (
    <CartProvider>
      <Router>
        <Routes>
          {/* <Route path="/" element={<Home />} /> */}
          <Route path="/" element={<Dashboard />} />
          {/* <Route path="/shop" element={<Courses />} /> */}
          <Route path="/roadmaps" element={<CognitiveMap />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/key" element={<Key />} />
          <Route path="/vip" element={<VIP />} />
          <Route path="/wallet" element={<WalletRecharge />} />
          <Route path="/user" element={<UserSettings />} />
          <Route path="/ai" element={<SmartChat />} />

        </Routes>
      </Router>
    </CartProvider>
  );
}

export default App;