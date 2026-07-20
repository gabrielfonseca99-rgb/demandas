import re

with open("src/components/DemandModal.tsx", "r") as f:
    text = f.read()

bad = """                        {/* SUBTASK TITLE */}
                        <span 
                          onClick={() => {
                            if (editingCard) {
                              // We simulate saving the current card before opening the new one
                              handleSave();
                              setTimeout(() => {
                                setEditingCard(subtask);
                              }, 100);
                            }
                          }}
                          className={`flex-1 text-[13px] font-medium cursor-pointer hover:underline ${subtask.stage === "done" ? "line-through opacity-50" : ""} ${isDarkMode ? "text-zinc-200 hover:text-indigo-400" : "text-slate-800 hover:text-indigo-600"}`}
                        >
                          {index + 1}. {subtask.title}
                        </span>"""

good = """                        {/* SUBTASK TITLE */}
                        <span 
                          onClick={() => {
                            if (editingCard) {
                              handleSave();
                              setTimeout(() => {
                                setEditingCard(subtask);
                                setIsDemandModalOpen(true);
                              }, 100);
                            }
                          }}
                          className={`flex-1 text-[13px] font-medium cursor-pointer hover:underline ${subtask.stage === "done" ? "line-through opacity-50" : ""} ${isDarkMode ? "text-zinc-200 hover:text-indigo-400" : "text-slate-800 hover:text-indigo-600"}`}
                        >
                          {index + 1}. {subtask.title}
                        </span>"""

if bad in text:
    text = text.replace(bad, good)
    print("Replaced subtask click")
else:
    print("Could not find subtask click")

with open("src/components/DemandModal.tsx", "w") as f:
    f.write(text)
