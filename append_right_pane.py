import re

with open("append_right_pane.py", "r") as f:
    pass # reusing

right_pane = """
          </div>
          {/* Right Pane (Activity/Comments) */}
          <div className={`w-80 lg:w-[380px] shrink-0 border-l flex flex-col ${isDarkMode ? "border-zinc-800 bg-zinc-950/30" : "border-slate-200 bg-slate-50/50"}`}>
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* COMMENTS MANAGER */}
              <div className="space-y-6">
                <div className={`space-y-4`}>
                  <div className={`flex items-center justify-between border-b pb-2.5 ${isDarkMode ? "border-zinc-800" : "border-slate-100"}`}>
                    <h4 className={`text-[10.5px] font-bold font-['Archivo'] uppercase tracking-widest flex items-center gap-1.5 ${isDarkMode ? "text-zinc-400" : "text-slate-500"}`}>
                      Activity
                    </h4>
                  </div>
                  {/* Scopes Comments list */}
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                    {!editingCard || comments.filter((c) => c.cardId === editingCard.id).length === 0 ? (
                      <p className="text-xs text-zinc-500 text-center py-4 italic">
                        Nenhum feedback cadastrado para este card. Escreva abaixo!
                      </p>
                    ) : (
                      comments.filter((c) => c.cardId === editingCard.id).map((comt) => {
                        const simpleAuthorInitials = comt.author.substring(0, 2).toUpperCase();
                        return (
                          <div key={comt.id} className="bg-transparent border border-zinc-850 p-2.5 rounded-lg space-y-1 text-xs text-left">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-300 font-bold flex items-center justify-center text-[9px] font-mono shadow border border-indigo-500/15">
                                  {simpleAuthorInitials}
                                </div>
                                <span className="font-bold text-zinc-300 text-[11px] font-sans">
                                  {comt.author}
                                </span>
                              </div>
                              <span className="text-[9px] text-zinc-500 font-mono tracking-tighter">
                                {comt.timestamp}
                              </span>
                            </div>
                            <p className="pl-7 text-[11px] text-zinc-400 leading-relaxed font-sans">
                              {comt.text}
                            </p>
                          </div>
                        );
                      })
                    )}
                  </div>
                  {/* Comment Insertion form */}
                  <form onSubmit={handleSubmitComment} className="flex gap-2 mt-4">
                    <input type="text" required placeholder="Escreva um comentário..." value={newCommentText} onChange={(e) => setNewCommentText(e.target.value)} className={`flex-1 border text-xs rounded-xl px-3 py-2 outline-none font-sans focus:border-indigo-500 ${isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-slate-200 text-slate-800'}`} />
                    <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-2 rounded-xl text-xs transition whitespace-nowrap shrink-0">
                      Enviar
                    </button>
                  </form>
                </div>
              </div>

              {/* VERSION HISTORY */}
              {editingCard && (
                <div className="space-y-6">
                  <div className={`space-y-4`}>
                    <div className={`flex items-center justify-between border-b pb-2.5 ${isDarkMode ? "border-zinc-800" : "border-slate-100"}`}>
                      <h4 className={`text-[10.5px] font-bold font-['Archivo'] uppercase tracking-widest flex items-center gap-1.5 ${isDarkMode ? "text-zinc-400" : "text-slate-500"}`}>
                        Histórico de Versões
                      </h4>
                    </div>
                    {(editingCard.versions || []).length === 0 ? (
                      <p className="text-xs text-zinc-500 text-center py-4 italic">Nenhuma versão anterior registrada.</p>
                    ) : (
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {(editingCard.versions || []).map((ver, i) => (
                          <div key={ver.id} className="flex items-center gap-3 p-2.5 bg-zinc-950 rounded-lg border border-zinc-800">
                            <div className="w-10 h-10 rounded-lg bg-zinc-800 overflow-hidden shrink-0">
                              {ver.artUrl ? (
                                <img src={ver.artUrl} alt={`v${i + 1}`} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[9px] text-zinc-600">N/A</div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[10px] font-bold text-zinc-300">Versão {i + 1}</p>
                              <p className="text-[9px] text-zinc-500 truncate">{ver.note || "Sem observação"}</p>
                            </div>
                            <span className="text-[9px] text-zinc-600 font-mono shrink-0">{new Date(ver.createdAt).toLocaleDateString("pt-BR")}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
"""

with open("src/components/DemandModal.tsx", "r") as f:
    content = f.read()

target = "{/* Modal Footer Controls */}"
idx = content.rfind(target)

if idx != -1:
    # Find the preceding "</div>"
    preceding_div_idx = content.rfind("</div>", 0, idx)
    if preceding_div_idx != -1:
        content = content[:preceding_div_idx] + right_pane + "\n" + content[preceding_div_idx:]
        with open("src/components/DemandModal.tsx", "w") as f:
            f.write(content)
        print("Injected successfully")
else:
    print("Could not find target")

