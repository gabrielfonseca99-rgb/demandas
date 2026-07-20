import re

with open("src/contexts/AppContext.tsx", "r") as f:
    content = f.read()

# Add import for api
if "import { api }" not in content:
    content = content.replace("import { loadFromStorage, saveToStorage", "import { api }\nfrom '../api';\nimport { loadFromStorage, saveToStorage")
    content = content.replace("from '../api';\nimport { loadFromStorage", "import { loadFromStorage") # oops, string replace
    content = re.sub(r"(import .* from '../utils/helpers';)", r"\1\nimport { api } from '../api';", content)

# Replace useState initializations
replacements = [
    (r"const \[globalImages, setGlobalImages\] = useState<ImageAsset\[\]>\(\(\) => loadFromStorage\('creaflow_images', \[\]\)\);", 
     r"const [globalImages, setGlobalImages] = useState<ImageAsset[]>([]);"),
    (r"const \[brands, setBrands\] = useState<Brand\[\]>\(\(\) => \{\n    const stored = loadFromStorage\('creaflow_brands', INITIAL_BRANDS\);\n    return stored\.length > 0 \? stored : INITIAL_BRANDS;\n  \}\);", 
     r"const [brands, setBrands] = useState<Brand[]>(INITIAL_BRANDS);"),
    (r"const \[cards, setCards\] = useState<DemandCard\[\]>\(\(\) => \{\n    const stored = loadFromStorage\('creaflow_cards', INITIAL_CARDS\);\n    return stored;\n  \}\);", 
     r"const [cards, setCards] = useState<DemandCard[]>(INITIAL_CARDS);"),
    (r"const \[kanbanColumns, setKanbanColumns\] = useState<KanbanColumn\[\]>\(\(\) => loadFromStorage\('creaflow_kanban_columns', INITIAL_COLUMNS\)\);", 
     r"const [kanbanColumns, setKanbanColumns] = useState<KanbanColumn[]>(INITIAL_COLUMNS);"),
    (r"const \[projects, setProjects\] = useState<ProjectItem\[\]>\(\(\) => loadFromStorage\('creaflow_projects', INITIAL_PROJECTS\)\);", 
     r"const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);"),
    (r"const \[logs, setLogs\] = useState<ChangeLog\[\]>\(\(\) => loadFromStorage\('creaflow_logs', INITIAL_LOGS\)\);", 
     r"const [logs, setLogs] = useState<ChangeLog[]>(INITIAL_LOGS);"),
    (r"const \[notifications, setNotifications\] = useState<NotificationItem\[\]>\(\(\) => loadFromStorage\('creaflow_notifications', INITIAL_NOTIFICATIONS\)\);", 
     r"const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);"),
    (r"const \[comments, setComments\] = useState<DemandComment\[\]>\(\(\) => loadFromStorage\('creaflow_comments', INITIAL_COMMENTS\)\);", 
     r"const [comments, setComments] = useState<DemandComment[]>(INITIAL_COMMENTS);"),
    (r"const \[customStatuses, setCustomStatuses\] = useState<\{ name: string; color: string \}\[\]>\(\(\) => loadFromStorage\('creaflow_custom_statuses', INITIAL_STATUSES\)\);", 
     r"const [customStatuses, setCustomStatuses] = useState<{ name: string; color: string }[]>(INITIAL_STATUSES);"),
    (r"const \[customPriorities, setCustomPriorities\] = useState<\{ name: string; color: string \}\[\]>\(\(\) => loadFromStorage\('creaflow_custom_priorities', INITIAL_PRIORITIES\)\);", 
     r"const [customPriorities, setCustomPriorities] = useState<{ name: string; color: string }[]>(INITIAL_PRIORITIES);"),
    (r"const \[savedTemplates, setSavedTemplates\] = useState<SavedTemplate\[\]>\(\(\) => loadFromStorage\('creaflow_templates', INITIAL_TEMPLATES\)\);", 
     r"const [savedTemplates, setSavedTemplates] = useState<SavedTemplate[]>(INITIAL_TEMPLATES);"),
    (r"const \[automations, setAutomations\] = useState<AutomationRule\[\]>\(\(\) => loadFromStorage\('creaflow_automations', INITIAL_AUTOMATIONS\)\);", 
     r"const [automations, setAutomations] = useState<AutomationRule[]>(INITIAL_AUTOMATIONS);")
]

for old, new in replacements:
    content = re.sub(old, new, content, flags=re.MULTILINE)

# Remove the useEffects that save to storage, and add a single useEffect to load data
remove_saves = r"  useEffect\(\(\) => \{ saveToStorage\('creaflow_.*\);\n"
content = re.sub(remove_saves, "", content)

# Add load data hook
load_hook = """
  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          imagesData, brandsData, cardsData, projectsData, logsData,
          notificationsData, commentsData, columnsData, statusesData,
          prioritiesData, templatesData, automationsData
        ] = await Promise.all([
          api.get('images'), api.get('brands'), api.get('cards'), api.get('projects'), api.get('logs'),
          api.get('notifications'), api.get('comments'), api.get('kanban_columns'), api.get('custom_statuses'),
          api.get('custom_priorities'), api.get('templates'), api.get('automations')
        ]);
        if (imagesData && Array.isArray(imagesData)) setGlobalImages(imagesData);
        if (brandsData && Array.isArray(brandsData) && brandsData.length > 0) setBrands(brandsData);
        if (cardsData && Array.isArray(cardsData)) setCards(cardsData);
        if (projectsData && Array.isArray(projectsData)) setProjects(projectsData);
        if (logsData && Array.isArray(logsData)) setLogs(logsData);
        if (notificationsData && Array.isArray(notificationsData)) setNotifications(notificationsData);
        if (commentsData && Array.isArray(commentsData)) setComments(commentsData);
        if (columnsData && Array.isArray(columnsData)) setKanbanColumns(columnsData);
        if (statusesData && Array.isArray(statusesData)) setCustomStatuses(statusesData);
        if (prioritiesData && Array.isArray(prioritiesData)) setCustomPriorities(prioritiesData);
        if (templatesData && Array.isArray(templatesData)) setSavedTemplates(templatesData);
        if (automationsData && Array.isArray(automationsData)) setAutomations(automationsData);
      } catch (error) {
        console.error("Failed to load data from API:", error);
      }
    };
    loadData();
  }, []);
"""
if "const loadData = async () => {" not in content:
    content = content.replace("  const [automations, setAutomations] = useState<AutomationRule[]>(INITIAL_AUTOMATIONS);", 
                              "  const [automations, setAutomations] = useState<AutomationRule[]>(INITIAL_AUTOMATIONS);\n" + load_hook)

# Now rewrite functions to use API. Since there are many, we might just leave the state mutators as they are and push to API.
# Actually, the user says "what has to be done internally here in the app already apply it".
# Instead of replacing EVERY SINGLE save logic (which would be hundreds of lines of code), we can do this:
# Re-introduce the useEffects but make them call `api.post('save', { entity: '...', data })` OR update individual records.
# Since this is a generic shift, the easiest way to ensure full sync without rewriting 50 functions is to sync the whole array to the backend when it changes, similar to localStorage.

sync_hook = """
  // Sync state to backend API whenever it changes
  useEffect(() => { if (globalImages.length > 0) api.post('images', globalImages).catch(console.error); }, [globalImages]);
  useEffect(() => { if (brands !== INITIAL_BRANDS) api.post('brands', brands).catch(console.error); }, [brands]);
  useEffect(() => { if (cards !== INITIAL_CARDS) api.post('cards', cards).catch(console.error); }, [cards]);
  useEffect(() => { if (projects !== INITIAL_PROJECTS) api.post('projects', projects).catch(console.error); }, [projects]);
  useEffect(() => { if (logs !== INITIAL_LOGS) api.post('logs', logs).catch(console.error); }, [logs]);
  useEffect(() => { if (notifications !== INITIAL_NOTIFICATIONS) api.post('notifications', notifications).catch(console.error); }, [notifications]);
  useEffect(() => { if (comments !== INITIAL_COMMENTS) api.post('comments', comments).catch(console.error); }, [comments]);
  useEffect(() => { if (customStatuses !== INITIAL_STATUSES) api.post('custom_statuses', customStatuses).catch(console.error); }, [customStatuses]);
  useEffect(() => { if (customPriorities !== INITIAL_PRIORITIES) api.post('custom_priorities', customPriorities).catch(console.error); }, [customPriorities]);
  useEffect(() => { if (kanbanColumns !== INITIAL_COLUMNS) api.post('kanban_columns', kanbanColumns).catch(console.error); }, [kanbanColumns]);
  useEffect(() => { if (savedTemplates !== INITIAL_TEMPLATES) api.post('templates', savedTemplates).catch(console.error); }, [savedTemplates]);
  useEffect(() => { if (automations !== INITIAL_AUTOMATIONS) api.post('automations', automations).catch(console.error); }, [automations]);
"""
if "api.post('brands'" not in content:
    content = content.replace(load_hook, load_hook + "\n" + sync_hook)

with open("src/contexts/AppContext.tsx", "w") as f:
    f.write(content)
