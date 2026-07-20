import re

with open("src/components/UsersManager.tsx", "r") as f:
    text = f.read()

# Let's add the missing state and confirmDeleteUser
state_to_add = """  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const confirmDeleteUser = () => {
    if (userToDelete) {
      setAllUsers(allUsers.filter(u => u.id !== userToDelete));
      setUserToDelete(null);
    }
  };
"""

text = text.replace("  const handleDeleteUser = (id: string) => {", state_to_add + "\n  const handleDeleteUser = (id: string) => {\n    setUserToDelete(id);\n    return; // disable the old code below\n")

with open("src/components/UsersManager.tsx", "w") as f:
    f.write(text)
