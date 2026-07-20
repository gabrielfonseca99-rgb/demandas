import re

with open("src/components/DemandModal.tsx", "r") as f:
    text = f.read()

bad = """                             const parentTask = cards?.find(c => c.id === editingCard.parentTaskId);
                             if (parentTask) {
                               onSaveDemand({
                                 id: editingCard?.id,
                                 title,
                                 theme,
                                 brandId,
                                 stage,
                                 assignedTo,
                                 priorityName,
                                 priorityColor,
                                 dueDate: dueDate || undefined,
                                 description: docLinkOrText,
                                 figmaUrl: figmaUrl || undefined,
                               });
                               setEditingCard(parentTask);
                             }"""

good = """                             const parentTask = cards?.find(c => c.id === editingCard.parentTaskId);
                             if (parentTask) {
                               onSaveDemand({
                                 id: editingCard?.id,
                                 title,
                                 theme,
                                 brandId,
                                 stage,
                                 assignedTo,
                                 priorityName,
                                 priorityColor,
                                 dueDate: dueDate || undefined,
                                 description: docLinkOrText,
                                 figmaUrl: figmaUrl || undefined,
                               });
                               setTimeout(() => {
                                 setEditingCard(parentTask);
                                 setIsDemandModalOpen(true);
                               }, 100);
                             }"""

if bad in text:
    text = text.replace(bad, good)
    print("Replaced parent click")
else:
    print("Could not find parent click")

with open("src/components/DemandModal.tsx", "w") as f:
    f.write(text)
