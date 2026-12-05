import { useState } from "react";
import "./App.css";
import CreatinineTool from "./tools/CreatinineTool.jsx";
import LdlTool from "./tools/LdlTool.jsx";

const TOOLS = [
  { id: "creatinine", label: "Tính Creatinin Clearance và CKD-EPI 2021", Component: CreatinineTool },
  { id: "ldl", label: "Tính LDL-C", Component: LdlTool },
];

function App() {
  const [activeId, setActiveId] = useState(() => {
    const fromHash = window.location.hash.slice(1);
    return TOOLS.some((tool) => tool.id === fromHash) ? fromHash : TOOLS[0].id;
  });

  function selectTool(id) {
    setActiveId(id);
    window.history.replaceState(null, "", `#${id}`);
  }
  const active = TOOLS.find((tool) => tool.id === activeId) ?? TOOLS[0];

  return (
    <div className="app">
      <header className="topbar">
        <img src={`${import.meta.env.BASE_URL}galant-logo.png`} alt="Logo Galant" className="topbar-logo" />
        <div className="topbar-title">Phòng xét nghiệm Galant</div>
      </header>

      <main className="page">
        <div className="card">
          <nav className="tabs" role="tablist" aria-label="Công cụ tính">
            {TOOLS.map((tool) => (
              <button
                key={tool.id}
                type="button"
                role="tab"
                aria-selected={tool.id === activeId}
                className={tool.id === activeId ? "tab active" : "tab"}
                onClick={() => selectTool(tool.id)}
              >
                {tool.label}
              </button>
            ))}
          </nav>

          {TOOLS.map((tool) => (
            <div key={tool.id} className="tool-pane" role="tabpanel" hidden={tool.id !== active.id}>
              <tool.Component />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;
