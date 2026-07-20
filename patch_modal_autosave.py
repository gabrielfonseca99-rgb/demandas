import re

with open("src/components/DemandModal.tsx", "r") as f:
    text = f.read()

autosave_func = """  const handleAutoSaveClose = (e?: React.MouseEvent) => {
    if (e && e.target !== e.currentTarget) return; // Only trigger if clicking exactly the backdrop

    if (!editingCard && (!title.trim() || title === "Pauta Sem Título")) {
      onClose();
      return;
    }
    
    if (title.trim()) {
      handleSave();
    } else {
      onClose();
    }
  };
"""

# Insert it before handleSave
if "const handleSave = () => {" in text:
    text = text.replace("const handleSave = () => {", autosave_func + "\n  const handleSave = () => {")

# Replace onClick={onClose} on backdrop
text = text.replace("onClick={onClose}\n    >\n      {/* Container */}", "onClick={handleAutoSaveClose}\n    >\n      {/* Container */}")
text = text.replace('onClick={onClose}\n                className="p-2 rounded-xl', 'onClick={() => handleAutoSaveClose()}\n                className="p-2 rounded-xl')

with open("src/components/DemandModal.tsx", "w") as f:
    f.write(text)

print("Patched autosave")
