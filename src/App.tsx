import React, { useEffect, useState } from "react";
import { useRoute, go } from "./lib/router";
import Home from "./minimal/Home";
import Understand from "./minimal/Understand";
import Practice from "./minimal/Practice";
import Tools from "./minimal/Tools";
import Notes from "./minimal/Notes";

// Hash routing keeps every view on one GitHub Pages document, so refreshes never 404.
export default function App() {
  const path = useRoute();
  const parts = path.split("/").filter(Boolean);
  const [section, a, b] = parts;
  let view: React.ReactNode;
  switch (section) {
    case undefined: view = <Home />; break;
    case "understand": view = <Understand n={a} />; break;
    case "practice": view = <Practice id={a} />; break;
    case "tools": view = <Tools id={a} challengeId={b} />; break;
    case "notes": view = <Notes tab={a} />; break;
    default: view = <Home />;
  }
  useEffect(() => {
    const titles: Record<string, string> = { understand: "Understand Your Brain", practice: "Practice", tools: "Visual Tools", notes: "Routine & Notes" };
    document.title = (section && titles[section] ? titles[section] + " · " : "") + "Sofie's Toolkit";
  }, [section]);
  return (
    <div className="m-wrap">
      {section !== undefined && (
        <button className="m-back" onClick={() => go(backTarget(section, a, b))} data-testid="back">← Back</button>
      )}
      <main id="main" key={path}>{view}</main>
    </div>
  );
}

// One Back link, always top-left. It returns to the previous level, then to the landing page.
function backTarget(section: string, a?: string, b?: string): string {
  if (section === "understand") return "/";
  if (section === "practice" && a) return "/practice";
  if (section === "tools" && b) return "/tools/" + a;
  if (section === "tools" && a) return "/tools";
  return "/";
}
