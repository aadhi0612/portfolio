import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LoadingScreen from "./components/LoadingScreen";
import { ScrollProgress } from "./components/ui";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Experience from "./pages/Experience";
import Skills from "./pages/Skills";
import Community from "./pages/Community";
import Feedback from "./pages/Feedback";
import Contact from "./pages/Contact";

function Page({ children }: { children: ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children}
    </motion.main>
  );
}

export default function App() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const done = useCallback(() => setLoading(false), []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <>
      <AnimatePresence>{loading && <LoadingScreen onComplete={done} />}</AnimatePresence>
      {!loading && (
        <>
          <ScrollProgress />
          <Navbar />
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Page><Home /></Page>} />
              <Route path="/projects" element={<Page><Projects /></Page>} />
              <Route path="/experience" element={<Page><Experience /></Page>} />
              <Route path="/skills" element={<Page><Skills /></Page>} />
              <Route path="/community" element={<Page><Community /></Page>} />
              <Route path="/feedback" element={<Page><Feedback /></Page>} />
              <Route path="/contact" element={<Page><Contact /></Page>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
          <Footer />
        </>
      )}
    </>
  );
}
