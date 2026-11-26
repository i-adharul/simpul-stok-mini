import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import BaseLayout from "./layouts/BaseLayout";
import LoginPage from "./pages/LoginPage";
import ProductsPage from "./pages/ProductsPage";
import MovementsPage from "./pages/MovementsPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/products" />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<BaseLayout />}>
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/movements" element={<MovementsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
