# ensuring the correct casing of Segoe
import re
with open("src/index.css", "r") as f:
    print("Segoe" in f.read())
