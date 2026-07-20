import re

with open("src/components/DemandModal.tsx", "r") as f:
    content = f.read()

# I need to find getPath and replace it with getPathItems as well, or just add getPathItems.
# Let's add getPathItems below getPath
get_path_code = """  const getPath = (
    projectId?: string,
    projects: ProjectItem[] = [],
  ): string => {"""

get_path_items_code = """  const getPathItems = (
    projectId?: string,
    projects: ProjectItem[] = [],
  ): ProjectItem[] => {
    if (!projectId) return [];
    const findItem = (id: string) => projects.find((p) => p.id === id);
    const path: ProjectItem[] = [];
    let currentId: string | undefined = projectId;
    while (currentId) {
      const item = findItem(currentId);
      if (!item) break;
      path.unshift(item);
      currentId = item.parentId;
    }
    return path;
  };

  const getPath = ("""

content = content.replace(get_path_code, get_path_items_code)

# Now, let's find the JSX part
old_jsx = """                {editingCard?.projectId &&
                  getPath(editingCard.projectId, projects) && (
                    <div
                      className={`text-[10.5px] font-semibold font-mono tracking-wider uppercase mb-1.5 px-2 ${isDarkMode ? "text-zinc-500" : "text-slate-400"}`}
                    >
                      {getPath(editingCard.projectId, projects)}
                    </div>
                  )}"""

new_jsx = """                {editingCard?.projectId && getPathItems(editingCard.projectId, projects).length > 0 && (
                  <button 
                    type="button"
                    className={`flex items-center gap-1.5 text-[11px] font-medium font-sans mb-1.5 px-2 py-1 rounded-md transition-colors ${isDarkMode ? "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"}`}
                  >
                    <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                    {getPathItems(editingCard.projectId, projects).map((item, index, array) => (
                      <React.Fragment key={item.id}>
                        <div className="flex items-center gap-1.5">
                          {item.type === 'folder' ? (
                            <Folder className="w-3 h-3 text-indigo-400" fill="currentColor" fillOpacity={0.2} />
                          ) : (
                            <div className="w-2 h-2 rounded-full border-[1.5px] border-current opacity-70" style={{ color: item.color || '#6366f1' }} />
                          )}
                          <span>{item.name}</span>
                        </div>
                        {index < array.length - 1 && (
                          <span className="opacity-40 font-light mx-0.5">/</span>
                        )}
                      </React.Fragment>
                    ))}
                    <span className="opacity-30 font-light ml-0.5">|</span>
                  </button>
                )}"""

content = content.replace(old_jsx, new_jsx)

# ensure ChevronDown and Folder are imported
imports_start = content.find("import {")
imports_end = content.find("} from \"lucide-react\";")

imports_str = content[imports_start:imports_end]
if "ChevronDown" not in imports_str:
    content = content.replace("} from \"lucide-react\";", "  ChevronDown,\n} from \"lucide-react\";")
if "Folder" not in imports_str:
    content = content.replace("} from \"lucide-react\";", "  Folder,\n} from \"lucide-react\";")

with open("src/components/DemandModal.tsx", "w") as f:
    f.write(content)

print("Done")
