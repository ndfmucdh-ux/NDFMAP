import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// PeticionesOracion redirects to SistemaOracion (same page, different route name)
export default function PeticionesOracion() {
  const navigate = useNavigate();
  useEffect(() => { navigate("/oracion", { replace: true }); }, [navigate]);
  return null;
}