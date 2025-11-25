import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login_b from "./Login_b";
import Dashboard from "./Dashboard";
import TrabajadorDashboard from "./TrabajadorDashboard";
import Historial from "./Historial";
import Admin from "./admin";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/login" element={<Login_b />} />
        <Route path="/trabajador" element={<TrabajadorDashboard />} />
        <Route path="/historial" element={<Historial />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

