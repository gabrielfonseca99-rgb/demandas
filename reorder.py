import re

with open("src/components/DemandModal.tsx", "r") as f:
    content = f.read()

# Locate COMMENTS MANAGER block start and end
# It starts at:
#              {/* COMMENTS MANAGER */}
# It ends right before:
#            </div>
#          )}
#          {/* SUBTASKS SECTION */}

comments_start = content.find("              {/* COMMENTS MANAGER */}")
version_end = content.find("            </div>\n          )}\n\n          {/* SUBTASKS SECTION */}")

if comments_start == -1 or version_end == -1:
    print("Could not find blocks")
else:
    extracted_block = content[comments_start:version_end]
    content = content[:comments_start] + content[version_end:]

    # Now we need to insert the extracted block into a new Right Pane
    right_pane = f"""          </div>
          {{/* Right Pane (Activity/Comments) */}}
          <div className={{`w-80 lg:w-[380px] shrink-0 border-l flex flex-col ${{isDarkMode ? "border-zinc-800 bg-zinc-950/30" : "border-slate-200 bg-slate-50/50"}}`}}>
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
{extracted_block}
            </div>
"""
    # Insert right pane before:
    #         </div>
    #         {/* Modal Footer Controls */}
    footer_idx = content.find("        </div>\n        {/* Modal Footer Controls */}")
    
    # We also need to change the left pane closing tag since we replace it in the `right_pane` string above
    # Wait, the closing tag of Left Pane is right before Modal Footer Controls.
    # We replace:
    #         </div>
    #         {/* Modal Footer Controls */}
    # With:
    # {right_pane}
    #         </div>
    #         {/* Modal Footer Controls */}
    
    content = content[:footer_idx] + right_pane + content[footer_idx:]

    with open("src/components/DemandModal.tsx", "w") as f:
        f.write(content)
    print("Done")
