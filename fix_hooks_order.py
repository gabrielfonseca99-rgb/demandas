import re

with open("src/components/ProjectsSidebar.tsx", "r") as f:
    text = f.read()

# We need to move `const [projectToDelete, setProjectToDelete] = useState<string | null>(null);`
# before `if (activeTab !== 'painel') return null;`

text = text.replace("  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);\n", "")

# Add it just before the resize logic (or close to the other useStates)
insert_point = "  // Resize logic\n"
text = text.replace(insert_point, "  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);\n\n" + insert_point)

with open("src/components/ProjectsSidebar.tsx", "w") as f:
    f.write(text)
