import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          minHeight: "100vh",
          background: "#0a0c0f",
          color: "#e8eaf0",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "monospace",
          gap: "12px",
          padding: "24px"
        }}>
          <div style={{ fontSize: "32px" }}>⚠</div>
          <div style={{ fontSize: "18px", color: "#f87171" }}>App crashed — check console (F12)</div>
          <div style={{
            background: "#1a1e24",
            border: "1px solid #333",
            borderRadius: "8px",
            padding: "16px",
            maxWidth: "600px",
            fontSize: "13px",
            color: "#f87171",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word"
          }}>
            {this.state.error.toString()}
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: "8px",
              padding: "8px 20px",
              background: "#3b82f6",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "14px"
            }}
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
