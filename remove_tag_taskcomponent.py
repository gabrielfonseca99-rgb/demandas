import re

with open("src/components/TaskComponent.tsx", "r") as f:
    content = f.read()

tag_start = content.find('{/* BRAND TAG */}')
if tag_start != -1:
    tag_end = content.find('</div>\n\n      </div>', tag_start)
    if tag_end != -1:
        content = content[:tag_start] + content[tag_end:]
    else:
        print("Could not find end of brand tag")
else:
    print("Could not find BRAND TAG")

with open("src/components/TaskComponent.tsx", "w") as f:
    f.write(content)
