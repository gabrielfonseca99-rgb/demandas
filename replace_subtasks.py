import re

with open("src/components/DemandModal.tsx", "r") as f:
    text = f.read()

subtasks_manager_start = '{/* SUBTASKS MANAGER */}'
reviewer_start = '{/* Right Pane (Activity/Comments) */}'

start_idx = text.find(subtasks_manager_start)
end_idx = text.find('{/* Right Pane (Activity/Comments) */}')

# We need to preserve activeModalTab === "reviewer" check, which is just before Right Pane
reviewer_check = '          {activeModalTab === "reviewer" && ('
end_idx = text.find(reviewer_check)

subtasks_ui = """{/* SUBTASKS MANAGER */}
              <div className="lg:col-span-12 space-y-6">
                <div className={`p-5 rounded-xl space-y-4 border ${isDarkMode ? "bg-transparent border-zinc-800" : "bg-transparent border-slate-200"}`}>
                  <div className={`flex items-center justify-between border-b pb-2.5 ${isDarkMode ? "border-zinc-800" : "border-slate-100"}`}>
                    <h4 className={`text-[10.5px] font-bold font-['Archivo'] uppercase tracking-widest flex items-center gap-1.5 ${isDarkMode ? "text-zinc-400" : "text-slate-500"}`}>Subtarefas ({editingCard?.subtasks?.length || 0})</h4>
                  </div>
                  <div className="space-y-2">
                    {(editingCard?.subtasks || []).map((subtask, index) => (
                      <div key={subtask.id} className={`flex items-center gap-3 py-2 px-1 border-b ${isDarkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
                        
                        {/* STATUS ICON */}
                        <div className="relative">
                          <button onClick={() => setSubtaskPopover(subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'status' ? null : { type: 'status', id: subtask.id })} className="w-5 h-5 flex items-center justify-center relative cursor-pointer group shrink-0">
                            {subtask.stage === 'done' ? (
                              <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shadow-sm">
                                <span className="text-[10px] text-white font-bold">✓</span>
                              </div>
                            ) : subtask.stage === 'alteracao' ? (
                              <div className="w-5 h-5 rounded-full border-2 border-red-500 bg-white overflow-hidden relative shadow-sm">
                                <div className="absolute bottom-0 left-0 w-full h-[75%] bg-red-500" />
                              </div>
                            ) : subtask.stage === 'em_aprovacao' ? (
                              <div className="w-5 h-5 rounded-full border-2 border-amber-400 bg-white overflow-hidden relative shadow-sm">
                                <div className="absolute bottom-0 left-0 w-full h-1/2 bg-amber-400" />
                              </div>
                            ) : (
                              <div className={`w-5 h-5 rounded-full border-2 ${isDarkMode ? 'border-zinc-600 bg-transparent' : 'border-slate-300 bg-white'} shadow-sm group-hover:border-indigo-400`} />
                            )}
                          </button>
                          
                          {/* STATUS POPOVER */}
                          {subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'status' && (
                            <div className={`absolute top-6 left-0 w-40 z-50 rounded-lg shadow-xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'} py-1 flex flex-col`}>
                              <button onClick={() => { handleUpdateSubtask(subtask.id, { stage: 'a_fazer' }); setSubtaskPopover(null); }} className={`text-left px-3 py-1.5 text-xs hover:bg-indigo-50 hover:text-indigo-600 ${isDarkMode ? 'hover:bg-zinc-800' : ''}`}>A Fazer</button>
                              <button onClick={() => { handleUpdateSubtask(subtask.id, { stage: 'em_aprovacao' }); setSubtaskPopover(null); }} className={`text-left px-3 py-1.5 text-xs hover:bg-indigo-50 hover:text-indigo-600 ${isDarkMode ? 'hover:bg-zinc-800' : ''}`}>Em Aprovação</button>
                              <button onClick={() => { handleUpdateSubtask(subtask.id, { stage: 'alteracao' }); setSubtaskPopover(null); }} className={`text-left px-3 py-1.5 text-xs hover:bg-indigo-50 hover:text-indigo-600 ${isDarkMode ? 'hover:bg-zinc-800' : ''}`}>Alteração</button>
                              <button onClick={() => { handleUpdateSubtask(subtask.id, { stage: 'done' }); setSubtaskPopover(null); }} className={`text-left px-3 py-1.5 text-xs hover:bg-indigo-50 hover:text-indigo-600 ${isDarkMode ? 'hover:bg-zinc-800' : ''}`}>Concluída</button>
                            </div>
                          )}
                        </div>

                        {/* SUBTASK TITLE */}
                        <span className={`flex-1 text-[13px] font-medium ${subtask.stage === "done" ? "line-through opacity-50" : ""} ${isDarkMode ? "text-zinc-200" : "text-slate-800"}`}>
                          {index + 1}. {subtask.title}
                        </span>
                        
                        {/* ASSIGNEE */}
                        <div className="relative shrink-0 flex items-center justify-center">
                          <button onClick={() => setSubtaskPopover(subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'assignee' ? null : { type: 'assignee', id: subtask.id })} className="w-6 h-6 rounded-full overflow-hidden shrink-0 border border-slate-200 hover:ring-2 ring-indigo-400 cursor-pointer flex items-center justify-center text-[10px] font-bold text-white bg-indigo-500">
                            {(() => {
                              const assigned = subtask.assignedTo?.[0];
                              if (assigned) {
                                const user = allUsers.find(u => u.name === assigned);
                                if (user?.avatarUrl) return <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />;
                                return assigned.substring(0,2).toUpperCase();
                              }
                              return <span className="text-[10px]"><User className="w-3 h-3 text-white"/></span>;
                            })()}
                          </button>
                          
                          {/* ASSIGNEE POPOVER */}
                          {subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'assignee' && (
                            <div className={`absolute top-8 right-0 w-48 z-50 rounded-lg shadow-xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'} py-1 max-h-48 overflow-y-auto`}>
                              {allUsers.map(user => (
                                <button key={user.id} onClick={() => { handleUpdateSubtask(subtask.id, { assignedTo: [user.name] }); setSubtaskPopover(null); }} className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-indigo-50 hover:text-indigo-600 ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-300 hover:text-white' : 'text-slate-700'}`}>
                                  <div className="w-5 h-5 rounded-full overflow-hidden shrink-0 bg-indigo-500 text-white flex items-center justify-center font-bold text-[8px]">
                                    {user.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full object-cover"/> : user.name.substring(0,2).toUpperCase()}
                                  </div>
                                  <span className="truncate">{user.name}</span>
                                </button>
                              ))}
                              <button onClick={() => { handleUpdateSubtask(subtask.id, { assignedTo: [] }); setSubtaskPopover(null); }} className="w-full text-left px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 mt-1">
                                Remover responsável
                              </button>
                            </div>
                          )}
                        </div>

                        {/* PRIORITY */}
                        <div className="relative shrink-0 flex items-center justify-center">
                          <button onClick={() => setSubtaskPopover(subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'priority' ? null : { type: 'priority', id: subtask.id })} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer">
                            {(() => {
                               const prioColor = PRIORITIES.find(p => p.name === subtask.priorityName)?.color || '#94a3b8';
                               return <Flag className="w-4 h-4" style={{ color: prioColor, fill: subtask.priorityName && subtask.priorityName !== 'Baixa' ? prioColor : 'none', opacity: subtask.priorityName ? 1 : 0.5 }} />;
                            })()}
                          </button>
                          
                          {/* PRIORITY POPOVER */}
                          {subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'priority' && (
                            <div className={`absolute top-8 right-0 w-32 z-50 rounded-lg shadow-xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'} py-1 flex flex-col`}>
                              {PRIORITIES.map(p => (
                                <button key={p.name} onClick={() => { handleUpdateSubtask(subtask.id, { priorityName: p.name, priorityColor: p.color }); setSubtaskPopover(null); }} className={`flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-indigo-50 ${isDarkMode ? 'hover:bg-zinc-800' : ''}`}>
                                  <Flag className="w-3 h-3" style={{ color: p.color, fill: p.color }} />
                                  <span>{p.name}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <button onClick={() => { if (handleDeleteSubtask) handleDeleteSubtask(subtask.id); }} className="p-1.5 text-zinc-400 hover:text-red-500 transition opacity-0 group-hover:opacity-100 shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex">
                    <input type="text" value={newSubtaskTitleModal} onChange={(e) => setNewSubtaskTitleModal(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (newSubtaskTitleModal && editingCard && onAddSubtask) { onAddSubtask(editingCard.id, newSubtaskTitleModal); setNewSubtaskTitleModal(""); } } }} placeholder="+ Add Tarefa" className={`flex-1 px-1 py-1 text-xs bg-transparent outline-none transition ${isDarkMode ? "text-zinc-400 focus:text-zinc-100" : "text-slate-500 focus:text-slate-800"}`} />
                  </div>
                </div>
              </div>
            </div>
          )}
"""

if start_idx != -1 and end_idx != -1:
    new_content = text[:start_idx] + subtasks_ui + text[end_idx:]
    with open("src/components/DemandModal.tsx", "w") as f:
        f.write(new_content)
else:
    print("Could not find insertion points")
