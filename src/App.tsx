import { useState } from 'react';
import { Outlet, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import SellerGate from './components/SellerGate';
import { getSeller, isSellerSignedIn, signOutSeller } from './lib/auth';
import Landing from './pages/Landing';
import BuyerHome from './pages/BuyerHome';
import Dashboard from './pages/Dashboard';
import BuyerChat from './pages/BuyerChat';
import LeadsPage from './pages/LeadsPage';
import NotFound from './pages/NotFound';

function SellerLayout() {
  const [authed, setAuthed] = useState(isSellerSignedIn);
  if (!authed) return <SellerGate onAuthed={() => setAuthed(true)} />;
  return (
    <>
      <NavBar
        name={getSeller()?.name ?? ''}
        onSignOut={() => {
          signOutSeller();
          setAuthed(false);
        }}
      />
      <Outlet />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<SellerLayout />}>
        <Route path="/seller" element={<Dashboard />} />
        <Route path="/leads" element={<LeadsPage />} />
      </Route>
      <Route path="/" element={<Landing />} />
      <Route path="/buyer" element={<BuyerHome />} />
      <Route path="/p/:propertyId" element={<BuyerChat />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
