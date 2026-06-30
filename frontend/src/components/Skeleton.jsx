import React from "react";
import "../styles/Skeleton.css";

export default function Skeleton({ type = "text", width, height, className = "" }) {
  const style = {
    width: width || undefined,
    height: height || undefined,
  };

  return <div className={`skeleton skeleton--${type} ${className}`} style={style} />;
}
