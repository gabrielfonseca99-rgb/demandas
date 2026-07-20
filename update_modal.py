import re

with open("src/components/DemandModal.tsx", "r") as f:
    content = f.read()

# Replace the grid in DemandModal
start_marker = 'id="parameters-dashboard-panel"'
end_marker = '{/* TABS */}'

start_idx = content.find(start_marker)
if start_idx == -1:
    print("Start marker not found")
    exit(1)

# Backtrack to the opening div of parameters-dashboard-panel
back_idx = content.rfind('<div', 0, start_idx)

end_idx = content.find(end_marker)
if end_idx == -1:
    print("End marker not found")
    exit(1)

old_panel = content[back_idx:end_idx]

new_panel = """<div
              ref={popoverRef}
              className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5 relative z-30 px-2"
              id="parameters-dashboard-panel"
            >
              {/* 1. Status Fila Kanban */}
              <div className="flex items-center gap-4">
                <div className={`w-32 flex items-center gap-2 ${isDarkMode ? "text-zinc-500" : "text-slate-500"}`}>
                  <Target className="w-4 h-4" />
                  <span className="text-[13px] font-medium">Status</span>
                </div>
                <div className="flex-1 relative">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePopover(activePopover === "status" ? null : "status")
                    }
                    className={`h-[28px] px-2.5 inline-flex items-center gap-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800/60 dark:hover:bg-zinc-700 transition ${isDarkMode ? "text-zinc-200" : "text-slate-800"}`}
                  >
                    <span>
                      {kanbanColumns.find((c) => c.id === stage)?.title || stage}
                    </span>
                    <span className="text-[10px] opacity-60">▶</span>
                  </button>
                  {activePopover === "status" && (
                    <div
                      className={`absolute top-full left-0 mt-1.5 z-40 w-56 border rounded-xl shadow-2xl p-1 ${isDarkMode ? "bg-[#0f111a] border-zinc-800 text-zinc-100" : "bg-white border-slate-200 text-slate-800"}`}
                    >
                      {kanbanColumns.map((col) => (
                        <button
                          type="button"
                          key={col.id}
                          onClick={() => {
                            setStage(col.id);
                            setActivePopover(null);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs rounded-lg transition flex items-center justify-between ${isDarkMode ? "hover:bg-zinc-900 text-zinc-200" : "hover:bg-slate-100 text-slate-800"}`}
                        >
                          <span className="font-semibold">{col.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Responsável */}
              <div className="flex items-center gap-4">
                <div className={`w-32 flex items-center gap-2 ${isDarkMode ? "text-zinc-500" : "text-slate-500"}`}>
                  <User className="w-4 h-4" />
                  <span className="text-[13px] font-medium">Responsáveis</span>
                </div>
                <div className="flex-1 relative">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePopover(activePopover === "assignee" ? null : "assignee")
                    }
                    className={`flex items-center gap-2 text-xs transition ${isDarkMode ? "text-zinc-200 hover:text-white" : "text-slate-800 hover:text-black"}`}
                  >
                    {assignedTo.length > 0 ? (
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1.5">
                          {assignedTo.map((name) => {
                            const user = allUsers.find((u) => u.name === name);
                            if (!user) return null;
                            return (
                              <div
                                key={user.id}
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white shadow-sm border border-black/10 shrink-0 ${user.avatarColor}`}
                              >
                                {user.name.substring(0,2).toUpperCase()}
                              </div>
                            );
                          })}
                        </div>
                        <span className="font-medium">
                          {assignedTo.join(", ")}
                        </span>
                      </div>
                    ) : (
                      <span className="text-zinc-500 italic">Vazio</span>
                    )}
                  </button>
                  {activePopover === "assignee" && (
                    <div
                      className={`absolute top-full left-0 mt-1.5 z-40 w-64 border rounded-xl shadow-2xl p-1 ${isDarkMode ? "bg-[#0f111a] border-zinc-800 text-zinc-100" : "bg-white border-slate-200 text-slate-800"}`}
                    >
                      <div
                        className={`px-2.5 py-1 text-[9px] uppercase font-semibold tracking-wider text-zinc-500 border-b ${isDarkMode ? "border-zinc-850" : "border-slate-200"}`}
                      >
                        Integrantes
                      </div>
                      {allUsers.map((usr) => (
                        <button
                          type="button"
                          key={usr.id}
                          onClick={() => {
                            setAssignedTo((prev) =>
                              prev.includes(usr.name)
                                ? prev.filter((n) => n !== usr.name)
                                : [...prev, usr.name],
                            );
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded-lg transition flex items-center gap-2 text-xs mt-0.5 ${assignedTo.includes(usr.name) ? (isDarkMode ? "bg-indigo-900/50 text-indigo-200" : "bg-indigo-100 text-indigo-700") : isDarkMode ? "hover:bg-zinc-900 text-zinc-200" : "hover:bg-slate-100 text-slate-800"}`}
                        >
                          <div className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-[8px] font-bold text-white shrink-0 ${usr.avatarColor}`}>
                            {usr.name.substring(0,2).toUpperCase()}
                          </div>
                          <div className="truncate">
                            <p className="font-semibold leading-tight">
                              {usr.name.split(" (")[0]}
                            </p>
                            <p className="text-[9px] text-zinc-500 leading-none mt-0.5 capitalize">
                              {usr.role}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Prazo Entrega */}
              <div className="flex items-center gap-4">
                <div className={`w-32 flex items-center gap-2 ${isDarkMode ? "text-zinc-500" : "text-slate-500"}`}>
                  <Calendar className="w-4 h-4" />
                  <span className="text-[13px] font-medium">Datas</span>
                </div>
                <div className="flex-1 flex items-center gap-2">
                  <span className={`text-xs ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Início <span className="opacity-60">→</span></span>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => document.getElementById('modal-date-picker')?.showPicker()}
                      className={`flex items-center gap-1 text-xs font-semibold transition hover:opacity-80 ${dueDate ? 'text-red-500' : (isDarkMode ? 'text-zinc-400' : 'text-slate-500')}`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      {dueDate ? new Date(dueDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : 'Vazio'}
                    </button>
                    <input
                      id="modal-date-picker"
                      type="date"
                      value={dueDate || ""}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="absolute inset-0 opacity-0 cursor-pointer w-0 h-0"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Prioridade */}
              <div className="flex items-center gap-4">
                <div className={`w-32 flex items-center gap-2 ${isDarkMode ? "text-zinc-500" : "text-slate-500"}`}>
                  <Flag className="w-4 h-4" />
                  <span className="text-[13px] font-medium">Prioridade</span>
                </div>
                <div className="flex-1 relative">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePopover(activePopover === "priority" ? null : "priority")
                    }
                    className={`flex items-center gap-1.5 text-xs font-medium transition hover:opacity-80 ${isDarkMode ? 'text-zinc-200' : 'text-slate-800'}`}
                  >
                    {priorityName ? (
                      <>
                        <Flag className="w-3.5 h-3.5" style={{ color: priorityColor, fill: priorityColor }} />
                        <span>{priorityName}</span>
                      </>
                    ) : (
                      <span className="text-zinc-500 italic">Vazio</span>
                    )}
                  </button>
                  {activePopover === "priority" && (
                    <div
                      className={`absolute top-full left-0 mt-1.5 z-40 w-48 border rounded-xl shadow-2xl p-1 ${isDarkMode ? "bg-[#0f111a] border-zinc-800 text-zinc-100" : "bg-white border-slate-200 text-slate-800"}`}
                    >
                      {PRIORITIES.map((p) => (
                        <button
                          type="button"
                          key={p.name}
                          onClick={() => {
                            setPriorityName(p.name);
                            setPriorityColor(p.color);
                            setActivePopover(null);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs rounded-lg transition flex items-center gap-2 ${isDarkMode ? "hover:bg-zinc-900 text-zinc-200" : "hover:bg-slate-100 text-slate-800"}`}
                        >
                          <Flag className="w-3.5 h-3.5" style={{ color: p.color, fill: p.color }} />
                          <span className="font-semibold">{p.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 5. Empresa (Etiquetas) */}
              <div className="flex items-center gap-4">
                <div className={`w-32 flex items-center gap-2 ${isDarkMode ? "text-zinc-500" : "text-slate-500"}`}>
                  <Tag className="w-4 h-4" />
                  <span className="text-[13px] font-medium">Empresa</span>
                </div>
                <div className="flex-1 relative">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePopover(activePopover === "brand" ? null : "brand")
                    }
                    className={`flex items-center gap-1.5 text-xs font-medium transition hover:opacity-80 ${isDarkMode ? 'text-zinc-200' : 'text-slate-800'}`}
                  >
                    {brandId ? (
                      <span className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-zinc-800/60 px-2 py-0.5 rounded text-[11px] font-semibold">
                        {brands.find((b) => b.id === brandId)?.name || "Empresa"}
                      </span>
                    ) : (
                      <span className="text-zinc-500 italic">Vazio</span>
                    )}
                  </button>
                  {activePopover === "brand" && (
                    <div
                      className={`absolute top-full left-0 mt-1.5 z-40 w-56 border rounded-xl shadow-2xl p-1 ${isDarkMode ? "bg-[#0f111a] border-zinc-800 text-zinc-100" : "bg-white border-slate-200 text-slate-800"}`}
                    >
                      {brands.map((b) => (
                        <button
                          type="button"
                          key={b.id}
                          onClick={() => {
                            setBrandId(b.id);
                            setActivePopover(null);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs rounded-lg transition flex items-center justify-between ${isDarkMode ? "hover:bg-zinc-900 text-zinc-200" : "hover:bg-slate-100 text-slate-800"}`}
                        >
                          <span className="font-semibold">{b.name}</span>
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: b.primaryColor }}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            </div>
          """

content = content.replace(old_panel, new_panel)

with open("src/components/DemandModal.tsx", "w") as f:
    f.write(content)
