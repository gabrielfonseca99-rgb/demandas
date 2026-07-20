import re

with open("src/components/DemandModal.tsx", "r") as f:
    text = f.read()

bad = """                          if (newSubtask) {
                            setTimeout(() => {
                              setEditingCard(newSubtask);
                            }, 50);
                          }"""

good = """                          if (newSubtask) {
                            setTimeout(() => {
                              setEditingCard(newSubtask);
                              setIsDemandModalOpen(true);
                            }, 50);
                          }"""

if bad in text:
    text = text.replace(bad, good)
    print("Replaced create subtask")
else:
    print("Could not find create subtask")

with open("src/components/DemandModal.tsx", "w") as f:
    f.write(text)
