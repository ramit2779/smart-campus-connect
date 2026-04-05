import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import Footer from "./Footer";
import BottomNav from "./BottomNav";
import { getParkingStatus, getQueries } from "../services/api";
import { detectAnomaly } from "../utils/systemMonitor";
import { addPredictionLog } from "../store/aiPredictionLogStore";
import { useUserActivity } from "../context/UserActivityContext";

const ALERT_DISMISS_MS = 10000;

export default function Layout() {
  const location = useLocation();
  const { logActivity } = useUserActivity();
  const [isOpen, setIsOpen] = useState(false);
  const [systemAlertVisible, setSystemAlertVisible] = useState(false);

  useEffect(() => {
    logActivity(location.pathname);
  }, [location.pathname, logActivity]);

  useEffect(() => {
    const m = window.matchMedia("(min-width: 1024px)");
    const setFromMedia = (e) => setIsOpen(!!e.matches);
    setFromMedia(m);
    m.addEventListener("change", setFromMedia);
    return () => m.removeEventListener("change", setFromMedia);
  }, []);

  useEffect(() => {
    let timeoutId = null;
    Promise.all([getParkingStatus(), getQueries()])
      .then(([parkingSlots, queries]) => {
        if (detectAnomaly(parkingSlots, queries)) {
          addPredictionLog("anomaly", "High campus load detected");
          setSystemAlertVisible(true);
          timeoutId = setTimeout(() => setSystemAlertVisible(false), ALERT_DISMISS_MS);
        }
      })
      .catch(() => {});
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  const toggleSidebar = () => setIsOpen((prev) => !prev);
  const closeSidebar = () => setIsOpen(false);

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar isOpen={isOpen} onClose={closeSidebar} />
      <div className="flex flex-col flex-1 min-w-0">
        <AnimatePresence>
          {systemAlertVisible && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="flex items-center justify-center gap-2 px-4 py-3 bg-amber-500/20 text-amber-200 border-b border-amber-500/30">
                <span className="text-lg" aria-hidden>⚠</span>
                <p className="text-sm font-medium">
                  System Alert: High campus load detected
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <TopBar onToggleSidebar={toggleSidebar} />
        {/* Extra bottom padding on mobile to clear the fixed BottomNav (60px + 8px gap) */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 transition-all duration-300 bg-bg overflow-x-hidden pb-20 lg:pb-8">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Footer — desktop only; mobile uses BottomNav */}
        <div className="hidden lg:block">
          <Footer />
        </div>

        {/* Bottom navigation — mobile/tablet only */}
        <BottomNav />
      </div>
    </div>
  );
}
