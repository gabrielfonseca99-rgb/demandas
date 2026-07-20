import re

with open("src/components/DemandModal.tsx", "r") as f:
    text = f.read()

state_insert = """  const [subtaskPopover, setSubtaskPopover] = useState<{ type: 'status' | 'assignee' | 'priority', id: string } | null>(null);"""
text = text.replace('  const [newSubtaskTitleModal, setNewSubtaskTitleModal] = useState("");', '  const [newSubtaskTitleModal, setNewSubtaskTitleModal] = useState("");\n' + state_insert)

funcs_insert = """  const handleUpdateSubtask = (subtaskId: string, updates: Partial<DemandCard>) => {
    if (!editingCard) return;
    setCards(prevCards => prevCards.map(c => {
      if (c.id === editingCard.id) {
        const subtasks = c.subtasks || [];
        return { ...c, subtasks: subtasks.map(s => s.id === subtaskId ? { ...s, ...updates } : s) };
      }
      return c;
    }));
  };"""

text = text.replace('  const handleToggleSubtask = (subtaskId: string) => {', funcs_insert + '\n  const handleToggleSubtask = (subtaskId: string) => {')

with open("src/components/DemandModal.tsx", "w") as f:
    f.write(text)
