import { useLocation } from "react-router-dom";

/**
 * Page wrapper.
 *
 * IMPORTANT: This intentionally does NOT use AnimatePresence / motion exit
 * animations. Keeping the exiting page mounted during a transition was
 * causing pages to stack vertically ("infinite duplicate scroll") — when an
 * exiting route and the entering route both rendered, their sections appeared
 * one after another.
 *
 * Instead we key a plain <div> by pathname so React fully unmounts the old
 * page and mounts the new one. A lightweight CSS fade-in (defined in
 * index.css) gives a smooth feel without ever keeping two pages alive.
 */
export default function PageTransition({ children }) {
  const location = useLocation();

  return (
    <div
      key={location.pathname}
      className="animate-[fadeIn_0.2s_ease-out]"
      style={{ minHeight: "100vh", backgroundColor: "#171411" }}
    >
      {children}
    </div>
  );
}