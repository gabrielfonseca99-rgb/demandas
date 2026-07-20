import re

with open("src/contexts/AppContext.tsx", "r") as f:
    text = f.read()

text = text.replace("useState<{ name: string; color: string }[]>(INITIAL_STATUSES)", "useState<any[]>(INITIAL_STATUSES as any)")
text = text.replace("useState<{ name: string; color: string }[]>(INITIAL_PRIORITIES)", "useState<any[]>(INITIAL_PRIORITIES as any)")
text = text.replace("useState<DemandComment[]>(INITIAL_COMMENTS)", "useState<any[]>(INITIAL_COMMENTS as any)")

# Also fix the effects
text = text.replace("if (comments !== INITIAL_COMMENTS)", "if ((comments as any) !== INITIAL_COMMENTS)")
text = text.replace("if (customStatuses !== INITIAL_STATUSES)", "if ((customStatuses as any) !== INITIAL_STATUSES)")
text = text.replace("if (customPriorities !== INITIAL_PRIORITIES)", "if ((customPriorities as any) !== INITIAL_PRIORITIES)")

with open("src/contexts/AppContext.tsx", "w") as f:
    f.write(text)
