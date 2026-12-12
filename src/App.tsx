import { Outlet, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import Dashboard from './pages/Dashboard';
import BuyerChat from './pages/BuyerChat';
import LeadsPage from './pages/LeadsPage';
import NotFound from './pages/NotFound';

function SellerLayout() {
  return (
    <>
      <NavBar />
      <Outlet />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<SellerLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/leads" element={<LeadsPage />} />
      </Route>
      <Route path="/p/:propertyId" element={<BuyerChat />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
