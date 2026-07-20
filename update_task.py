import re

with open("src/components/TaskComponent.tsx", "r") as f:
    content = f.read()

# 1. Date display
old_date = """        {/* DATE */}
        <div className="relative card-action-btn">
          <button 
            onClick={(e) => { e.stopPropagation(); dateInputRef.current?.showPicker(); }}
            className={`w-6 h-6 rounded border flex items-center justify-center hover:bg-slate-50 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800' : 'bg-white border-slate-200'}`}
            title="Data de entrega"
          >
            <CalendarIcon className={`w-3.5 h-3.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`} />
          </button>
          <input 
            type="date"
            ref={dateInputRef}
            className="absolute inset-0 opacity-0 cursor-pointer w-0 h-0"
            value={card.dueDate || ''}
            onChange={(e) => {
              updateCard({ dueDate: e.target.value });
            }}
            onClick={e => e.stopPropagation()}
          />
        </div>"""

new_date = """        {/* DATE */}
        <div className="relative card-action-btn">
          <button 
            onClick={(e) => { e.stopPropagation(); dateInputRef.current?.showPicker(); }}
            className={`h-6 ${card.dueDate ? 'px-2' : 'w-6'} rounded border flex items-center justify-center gap-1 hover:bg-slate-50 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800' : 'bg-white border-slate-200'}`}
            title="Data de entrega"
          >
            <CalendarIcon className={`w-3.5 h-3.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`} />
            {card.dueDate && (
              <span className={`text-[10px] font-medium ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>
                {new Date(card.dueDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace(' de ', '/')}
              </span>
            )}
          </button>
          <input 
            type="date"
            ref={dateInputRef}
            className="absolute inset-0 opacity-0 cursor-pointer w-0 h-0"
            value={card.dueDate || ''}
            onChange={(e) => {
              updateCard({ dueDate: e.target.value });
            }}
            onClick={e => e.stopPropagation()}
          />
        </div>"""
content = content.replace(old_date, new_date)


# 2. Priority Flag Color
old_priority = """        {/* PRIORITY */}
        <div className="relative card-action-btn">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowPriorityDropdown(!showPriorityDropdown); setShowAssigneeDropdown(false); setShowTagDropdown(false); }}
            className={`w-6 h-6 rounded border flex items-center justify-center hover:bg-slate-50 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800' : 'bg-white border-slate-200'}`}
            style={card.priorityColor ? { borderColor: card.priorityColor, color: card.priorityColor, backgroundColor: isDarkMode ? `${card.priorityColor}20` : `${card.priorityColor}10` } : {}}
            title={card.priorityName || 'Prioridade'}
          >
            <Flag className="w-3.5 h-3.5" />
          </button>"""

new_priority = """        {/* PRIORITY */}
        <div className="relative card-action-btn">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowPriorityDropdown(!showPriorityDropdown); setShowAssigneeDropdown(false); setShowTagDropdown(false); }}
            className={`w-6 h-6 rounded border flex items-center justify-center hover:bg-slate-50 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800' : 'bg-white border-slate-200'}`}
            title={card.priorityName || 'Prioridade'}
          >
            <Flag className="w-3.5 h-3.5" style={{ color: card.priorityColor || (isDarkMode ? '#a1a1aa' : '#64748b'), fill: card.priorityColor ? `${card.priorityColor}40` : 'transparent' }} />
          </button>"""
content = content.replace(old_priority, new_priority)


# 3. Tag -> Brand dropdown
old_tag = """        {/* TAG */}
        <div className="relative card-action-btn">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowTagDropdown(!showTagDropdown); setShowAssigneeDropdown(false); setShowPriorityDropdown(false); }}
            className={`w-6 h-6 rounded border flex items-center justify-center hover:bg-slate-50 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800' : 'bg-white border-slate-200'}`}
            title={card.theme || 'Tag'}
          >
            <Tag className={`w-3.5 h-3.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`} />
          </button>
          
          {showTagDropdown && (
            <div className={`absolute top-full mt-1 left-0 z-50 w-48 rounded-lg shadow-lg border p-1 ${isDarkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-slate-200'}`}>
              {['Design', 'Social Media', 'Copywriting', 'Vídeo', 'Tráfego Pago', 'Relatório', 'Outros'].map(t => (
                <div 
                  key={t}
                  className={`px-2 py-1.5 text-xs rounded hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}
                  onClick={(e) => { e.stopPropagation(); updateCard({ theme: t }); setShowTagDropdown(false); }}
                >
                  {t}
                </div>
              ))}
            </div>
          )}
        </div>"""

new_tag = """        {/* BRAND TAG */}
        <div className="relative card-action-btn">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowTagDropdown(!showTagDropdown); setShowAssigneeDropdown(false); setShowPriorityDropdown(false); }}
            className={`w-6 h-6 rounded border flex items-center justify-center hover:bg-slate-50 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800' : 'bg-white border-slate-200'}`}
            title={brands.find(b => b.id === card.brandId)?.name || 'Marca'}
          >
            <Tag className={`w-3.5 h-3.5`} style={{ color: brands.find(b => b.id === card.brandId)?.primaryColor || (isDarkMode ? '#a1a1aa' : '#64748b') }} />
          </button>
          
          {showTagDropdown && (
            <div className={`absolute top-full mt-1 left-0 z-50 w-48 rounded-lg shadow-lg border p-1 max-h-48 overflow-y-auto ${isDarkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-slate-200'}`}>
              {brands.map(b => (
                <div 
                  key={b.id}
                  className={`px-2 py-1.5 text-xs rounded hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer flex items-center gap-2 ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}
                  onClick={(e) => { e.stopPropagation(); updateCard({ brandId: b.id }); setShowTagDropdown(false); }}
                >
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: b.primaryColor || '#6366f1' }} />
                  {b.name}
                </div>
              ))}
            </div>
          )}
        </div>"""
content = content.replace(old_tag, new_tag)

with open("src/components/TaskComponent.tsx", "w") as f:
    f.write(content)
