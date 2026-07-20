import re

with open("src/components/DemandModal.tsx", "r") as f:
    content = f.read()

# 1. Update font to Segoe UI in the project path
old_path_button = 'className={`flex items-center gap-1.5 text-[11px] font-medium font-sans mb-1.5 px-2 py-1 rounded-md transition-colors ${isDarkMode ? "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"}`}'
new_path_button = 'style={{ fontFamily: "Segoe UI, sans-serif" }} className={`flex items-center gap-1.5 text-[11px] font-medium mb-1.5 px-2 py-1 rounded-md transition-colors ${isDarkMode ? "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"}`}'
content = content.replace(old_path_button, new_path_button)

# 2. Fix the date picker to be clickable via overlay
old_date = """                  <div className="relative">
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
                  </div>"""

new_date = """                  <div className="relative flex items-center">
                    <div
                      className={`flex items-center gap-1 text-xs font-semibold transition hover:opacity-80 ${dueDate ? 'text-red-500' : (isDarkMode ? 'text-zinc-400' : 'text-slate-500')}`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      {dueDate ? new Date(dueDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : 'Vazio'}
                    </div>
                    <input
                      type="date"
                      value={dueDate || ""}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>"""

content = content.replace(old_date, new_date)

# 3. Remove Empresa field
empresa_start_idx = content.find('{/* 5. Empresa (Etiquetas) */}')
if empresa_start_idx != -1:
    empresa_end_idx = content.find('</div>\n            </div>', empresa_start_idx)
    if empresa_end_idx != -1:
        # replace to remove
        content = content[:empresa_start_idx] + content[empresa_end_idx:]

with open("src/components/DemandModal.tsx", "w") as f:
    f.write(content)
