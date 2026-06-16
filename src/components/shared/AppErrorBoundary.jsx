import React from "react";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageState from "@/components/shared/PageState";

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("App page error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <PageState
          state="error"
          title="No pudimos cargar esta página"
          description="Actualiza la página o vuelve al inicio si el problema continúa."
          headingLevel={1}
          actionLabel="Actualizar página"
          onAction={() => window.location.reload()}
        >
          <Button
            variant="outline"
            onClick={() => { window.location.href = "/"; }}
            className="mt-3 border-white/15 bg-transparent text-white hover:bg-white/10"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Ir al inicio
          </Button>
        </PageState>
      );
    }

    return this.props.children;
  }
}