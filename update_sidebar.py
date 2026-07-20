with open("src/components/Sidebar.tsx", "r") as f:
    content = f.read()

# 1. Remove Home from navItems
content = content.replace(
    "    { id: 'home', label: 'Início', icon: <Home className=\"w-5 h-5 shrink-0\" /> },\n",
    ""
)

# 2. Update Mobile Header
old_mobile_header = """          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-md">
              <Layers className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className={`text-base font-bold tracking-tight font-mono ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>GCR Creative</h1>
              <p className="text-[9px] text-slate-500 font-medium font-mono">Auto-Branding Hub</p>
            </div>
          </div>"""

new_mobile_header = """          <button onClick={() => handleTabClick('home')} className="flex items-center gap-2.5 text-left">
            <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-md">
              <Home className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className={`text-base font-bold tracking-tight font-mono ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>Início</h1>
            </div>
          </button>"""

content = content.replace(old_mobile_header, new_mobile_header)

# 3. Update Sidebar Logo
old_sidebar_logo = """          <div className={`p-4 border-b hidden md:flex items-center relative ${isMainMenuCollapsed ? 'justify-center' : 'justify-between px-6'} ${isDarkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20 shrink-0">
                <Layers className="h-5 w-5 text-white" />
              </div>
              {!isMainMenuCollapsed && (
                <div className="flex flex-col">
                  <h1 className={`text-sm font-bold tracking-tight font-mono ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>GCR Creative</h1>
                  <p className="text-[9px] text-slate-500 font-medium font-mono">Auto-Branding Hub</p>
                </div>
              )}
            </div>"""

new_sidebar_logo = """          <div className={`p-4 border-b hidden md:flex items-center relative ${isMainMenuCollapsed ? 'justify-center' : 'justify-between px-6'} ${isDarkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
            <button onClick={() => handleTabClick('home')} className="flex items-center gap-3 text-left">
              <div className={`h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 transition-all ${activeTab === 'home' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : (isDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-100 text-slate-500 hover:bg-slate-200')}`}>
                <Home className="h-5 w-5" />
              </div>
              {!isMainMenuCollapsed && (
                <div className="flex flex-col">
                  <h1 className={`text-sm font-bold tracking-tight font-mono ${activeTab === 'home' ? (isDarkMode ? 'text-white' : 'text-blue-600') : (isDarkMode ? 'text-zinc-100' : 'text-slate-800')}`}>Início</h1>
                </div>
              )}
            </button>"""

content = content.replace(old_sidebar_logo, new_sidebar_logo)

# 4. Remove Support and Settings
old_bottom = """          {[
            { id: 'support', icon: <Headphones className="w-5 h-5 shrink-0" />, label: 'Support' },
            { id: 'settings', icon: <Settings className="w-5 h-5 shrink-0" />, label: 'Settings' },
            { id: 'users', icon: <UserPlus className="w-5 h-5 shrink-0" />, label: 'Team' },
            { id: 'logout', icon: <LogOut className="w-5 h-5 shrink-0" />, label: 'Log Out' }
          ].map(item => ("""

new_bottom = """          {[
            { id: 'users', icon: <UserPlus className="w-5 h-5 shrink-0" />, label: 'Team' },
            { id: 'logout', icon: <LogOut className="w-5 h-5 shrink-0" />, label: 'Log Out' }
          ].map(item => ("""

content = content.replace(old_bottom, new_bottom)

with open("src/components/Sidebar.tsx", "w") as f:
    f.write(content)

