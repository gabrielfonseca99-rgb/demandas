import re

with open("src/contexts/AppContext.tsx", "r") as f:
    text = f.read()

text = text.replace("INITIAL_STATUSES as any", "INITIAL_STATUSES")
text = text.replace("INITIAL_PRIORITIES as any", "INITIAL_PRIORITIES")
text = text.replace("INITIAL_COMMENTS as any", "INITIAL_COMMENTS")

with open("src/contexts/AppContext.tsx", "w") as f:
    f.write(text)

