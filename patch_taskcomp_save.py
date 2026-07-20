import re

with open("src/components/TaskComponent.tsx", "r") as f:
    text = f.read()

bad = """  const { allUsers, setCards, kanbanColumns, isDarkMode, cards } = useApp();"""
good = """  const { allUsers, setCards, kanbanColumns, isDarkMode, cards, handleSaveDemand } = useApp();"""
if bad in text:
    text = text.replace(bad, good)
    print("Patched useApp imports")

bad_update = """  const updateCard = (updates: Partial<DemandCard>) => {
    setCards(prev => prev.map(c => c.id === card.id ? { ...c, ...updates } : c));
  };"""
good_update = """  const updateCard = (updates: Partial<DemandCard>) => {
    handleSaveDemand({ id: card.id, ...updates });
  };"""
if bad_update in text:
    text = text.replace(bad_update, good_update)
    print("Patched updateCard")

with open("src/components/TaskComponent.tsx", "w") as f:
    f.write(text)
