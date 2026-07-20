import re

with open("src/components/TaskComponent.tsx", "r") as f:
    text = f.read()

bad = """        {/* PRIORITY */}
        <div className="relative card-action-btn">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowPriorityDropdown(!showPriorityDropdown); setShowAssigneeDropdown(false); setShowTagDropdown(false); }}
            className={`w-6 h-6 rounded border flex items-center justify-center hover:bg-slate-50 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800' : 'bg-white border-slate-200'}`}
            title={card.priorityName || 'Prioridade'}
          >
            <Flag className="w-3.5 h-3.5" style={{ color: card.priorityColor || (isDarkMode ? '#a1a1aa' : '#64748b'), fill: card.priorityColor ? `${card.priorityColor}40` : 'transparent' }} />
          </button>"""

good = """        {/* PRIORITY */}
        <div className="relative card-action-btn">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowPriorityDropdown(!showPriorityDropdown); setShowAssigneeDropdown(false); setShowTagDropdown(false); }}
            className={`px-2 h-6 rounded border flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800' : 'bg-white border-slate-200'}`}
            title={card.priorityName || 'Prioridade'}
          >
            <Flag className="w-3.5 h-3.5" style={{ color: card.priorityColor || (isDarkMode ? '#a1a1aa' : '#64748b'), fill: card.priorityColor ? `${card.priorityColor}40` : 'transparent' }} />
            {card.priorityName && (
              <span className="text-[10px] font-bold" style={{ color: card.priorityColor }}>{card.priorityName}</span>
            )}
          </button>"""

if bad in text:
    text = text.replace(bad, good)
    print("Patched priority badge")
else:
    print("Could not find priority badge")

with open("src/components/TaskComponent.tsx", "w") as f:
    f.write(text)
