import React from "react";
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
          title="We couldn’t load this page"
          description="Please refresh the page or return home and try again."
          actionLabel="Refresh Page"
          onAction={() => window.location.reload()}
        />
      );
    }

    return this.props.children;
  }
}