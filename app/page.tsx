"use client";
import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    window.location.replace("/hub.html");
  }, []);

  return (
    <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif", background: "#f4f6f8", color: "#064e3b", fontWeight: "bold" }}>
      Loading EduPulse Global — Shaharul Academy & Welfare Hub...
    </div>
  );
}
