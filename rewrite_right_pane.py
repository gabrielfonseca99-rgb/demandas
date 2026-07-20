import re

with open("src/components/DemandModal.tsx", "r") as f:
    content = f.read()

# Replace `const { allUsers } = useApp();` with `const { allUsers, logs } = useApp();`
content = content.replace("const { allUsers } = useApp();", "const { allUsers, logs } = useApp();")

# Now let's replace the Right Pane entirely
start_str = '{/* Right Pane (Activity/Comments) */}'
end_str = '{/* Modal Footer Controls */}'
start_idx = content.find(start_str)
end_idx = content.find(end_str)

if start_idx != -1 and end_idx != -1:
    new_pane = """{/* Right Pane (Activity/Comments) */}
          <div className={`w-80 lg:w-[380px] shrink-0 border-l flex flex-col ${isDarkMode ? "border-zinc-800 bg-zinc-950/30" : "border-slate-200 bg-slate-50/50"}`}>
            <div className="flex-1 overflow-y-auto p-5 space-y-6 flex flex-col">
              <div className={`flex items-center justify-between border-b pb-2.5 ${isDarkMode ? "border-zinc-800" : "border-slate-100"}`}>
                <h4 className={`text-[10.5px] font-bold font-['Archivo'] uppercase tracking-widest flex items-center gap-1.5 ${isDarkMode ? "text-zinc-400" : "text-slate-500"}`}>
                  Activity
                </h4>
              </div>

              {/* Activity List */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                {(() => {
                  if (!editingCard) return null;
                  const cardLogs = (logs || []).filter(l => l.cardId === editingCard.id).map(l => ({ type: 'log', id: l.id, author: l.userName, text: l.action, timestamp: l.timestamp }));
                  const cardComments = (comments || []).filter(c => c.cardId === editingCard.id).map(c => ({ type: 'comment', id: c.id, author: c.author, text: c.text, timestamp: c.timestamp }));
                  
                  // Sort by timestamp is tricky if it's localized strings. Let's just assume we display logs then comments, or we can just try to parse if needed. But for visual consistency we interleave or show comments last.
                  const activities = [...cardLogs, ...cardComments];
                  
                  if (activities.length === 0) {
                    return <p className="text-xs text-zinc-500 text-center py-4 italic">Nenhuma atividade registrada.</p>;
                  }

                  return activities.map(act => (
                    <div key={act.id} className="flex gap-3 text-xs text-left">
                      <div className="mt-1 flex-shrink-0">
                        {act.type === 'log' ? (
                          <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${isDarkMode ? 'bg-zinc-600' : 'bg-slate-400'}`} />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-300 font-bold flex items-center justify-center text-[9px] font-mono shadow border border-indigo-500/15">
                            {act.author.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start gap-2">
                          <span className={`${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>
                            {act.type === 'log' ? (
                              <>
                                <span className="font-semibold mr-1">{act.author}</span>
                                <span className={isDarkMode ? 'text-zinc-400' : 'text-slate-500'}>{act.text}</span>
                              </>
                            ) : (
                              <>
                                <span className="font-semibold block mb-0.5">{act.author}</span>
                                <span className={isDarkMode ? 'text-zinc-300' : 'text-slate-700'} dangerouslySetInnerHTML={{ __html: act.text }} />
                              </>
                            )}
                          </span>
                          <span className={`text-[10px] whitespace-nowrap shrink-0 ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                            {act.timestamp}
                          </span>
                        </div>
                      </div>
                    </div>
                  ));
                })()}
              </div>

              {/* Comment Insertion form */}
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-zinc-800 shrink-0">
                <form onSubmit={handleSubmitComment} className="flex flex-col gap-2 relative">
                  <div className={`border rounded-xl overflow-hidden focus-within:border-indigo-500 transition-colors ${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-slate-300 bg-white'}`}>
                    <RichTextEditor 
                      content={newCommentText} 
                      onChange={(html) => setNewCommentText(html)} 
                      isDarkMode={isDarkMode} 
                    />
                    <div className="flex justify-end p-2 border-t border-slate-200 dark:border-zinc-800">
                      <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-1.5 rounded-lg text-xs transition">
                        Enviar
                      </button>
                    </div>
                  </div>
                </form>
              </div>

            </div>
          </div>
        </div>

        """
    
    content = content[:start_idx] + new_pane + content[end_idx:]

with open("src/components/DemandModal.tsx", "w") as f:
    f.write(content)
