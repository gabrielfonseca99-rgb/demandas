import re

with open("src/components/DemandModal.tsx", "r") as f:
    text = f.read()

bad = "const { allUsers, logs, setCards, deleteLog, deleteComment, setEditingCard } = useApp();"
good = "const { allUsers, logs, setCards, deleteLog, deleteComment, setEditingCard, setIsDemandModalOpen } = useApp();"

if bad in text:
    text = text.replace(bad, good)
    print("Replaced useApp")
else:
    print("Could not find useApp")

with open("src/components/DemandModal.tsx", "w") as f:
    f.write(text)
