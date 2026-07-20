with open("src/App.tsx", "r") as f:
    content = f.read()

# Make home full width like painel
content = content.replace(
    "activeTab === 'painel' ? 'xl:grid-cols-12 max-w-none' : 'xl:grid-cols-12 max-w-7xl'",
    "(activeTab === 'painel' || activeTab === 'home') ? 'xl:grid-cols-12 max-w-none' : 'xl:grid-cols-12 max-w-7xl'"
)

content = content.replace(
    "activeTab === 'painel'\n                  ? 'bg-transparent border-none p-0 shadow-none'",
    "(activeTab === 'painel' || activeTab === 'home')\n                  ? 'bg-transparent border-none p-0 shadow-none'"
)

with open("src/App.tsx", "w") as f:
    f.write(content)
