import Dashboard from "./components/Dashboard";
import './assets/css/style.css';
import { CartProvider } from "./context/CartContext";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import Home from "./pages/Home";
import CognitiveMap from "./pages/CognitiveMap";
import Courses from "./pages/Courses";

const App = () => {
  return (
    <CartProvider>
      <Router>
        <Routes>
          {/* <Route path="/" element={<Home />} /> */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/shop" element={<Courses />} />
          <Route path="/roadmaps" element={<CognitiveMap />} />
        </Routes>
      </Router>
    </CartProvider>
  );
}

export default App;