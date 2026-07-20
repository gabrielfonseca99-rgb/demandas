import re
with open("src/components/DemandModal.tsx", "r") as f:
    text = f.read()

# Make sure all setIsDemandModalOpen(true) were added
if "setIsDemandModalOpen(true);" in text:
    print("Found setIsDemandModalOpen(true);")
else:
    print("WARNING: Did not find setIsDemandModalOpen(true);")
