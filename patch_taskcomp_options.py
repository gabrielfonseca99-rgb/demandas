import re

with open("src/components/TaskComponent.tsx", "r") as f:
    text = f.read()

bad = """              {[
                { name: 'Baixa', color: '#10b981' },
                { name: 'Normal', color: '#3b82f6' },
                { name: 'Alta', color: '#f59e0b' },
                { name: 'Urgente', color: '#ef4444' }
              ].map(p => ("""

good = """              {[
                { name: 'Baixa', color: '#10b981' },
                { name: 'Média', color: '#3b82f6' },
                { name: 'Alta', color: '#f97316' },
                { name: 'Urgente', color: '#ef4444' }
              ].map(p => ("""

if bad in text:
    text = text.replace(bad, good)
    print("Patched priority options")
else:
    print("Could not find priority options")

with open("src/components/TaskComponent.tsx", "w") as f:
    f.write(text)
