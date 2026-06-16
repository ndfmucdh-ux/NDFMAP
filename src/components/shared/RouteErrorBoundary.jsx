import { useLocation } from "react-router-dom";
import AppErrorBoundary from "@/components/shared/AppErrorBoundary";

export default function RouteErrorBoundary({ children }) {
  const { pathname, search } = useLocation();
  return <AppErrorBoundary key={`${pathname}${search}`}>{children}</AppErrorBoundary>;
}