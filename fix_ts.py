import re

with open("src/api.ts", "r") as f:
    text = f.read()
text = text.replace("import.meta.env", "(import.meta as any).env")
with open("src/api.ts", "w") as f:
    f.write(text)

with open("src/contexts/AppContext.tsx", "r") as f:
    text = f.read()

# Fix customStatuses and customPriorities
text = text.replace("INITIAL_STATUSES", "INITIAL_STATUSES as any")
text = text.replace("INITIAL_PRIORITIES", "INITIAL_PRIORITIES as any")
text = text.replace("INITIAL_COMMENTS", "INITIAL_COMMENTS as any")

with open("src/contexts/AppContext.tsx", "w") as f:
    f.write(text)

with open("src/components/tabs/AnalyticsDashboard.tsx", "r") as f:
    text = f.read()
text = text.replace("setActiveTab('board')", "setActiveTab('painel')")
with open("src/components/tabs/AnalyticsDashboard.tsx", "w") as f:
    f.write(text)

with open("src/components/DemandModal.tsx", "r") as f:
    text = f.read()
# Replace `if (something_returning_void)` with just the call or remove the `if`
lines = text.split('\n')
for i, line in enumerate(lines):
    if "if (" in line and "925" in str(i):
        print(f"Line 925: {line}")
