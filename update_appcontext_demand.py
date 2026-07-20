import re

with open("src/contexts/AppContext.tsx", "r") as f:
    text = f.read()

bad = """  const handleSaveDemand = useCallback((cardData: Partial<DemandCard>) => {
    if (cardData.id) {
      // EDIT
      
      const updateCardRecursive = (cardsList: DemandCard[]): DemandCard[] => {
        return cardsList.map(c => {
          if (c.id === cardData.id) {
            // Removed spammy update log
            return { ...c, ...cardData, updatedAt: new Date().toISOString() };
          }
          if (c.subtasks && c.subtasks.length > 0) {
            return { ...c, subtasks: updateCardRecursive(c.subtasks) };
          }
          return c;
        });
      };

      setCards(prev => updateCardRecursive(prev));
    } else {
      // CREATE
      const newCard: DemandCard = {
        id: generateId('card'),
        brandId: cardData.brandId || 'gcr',
        title: cardData.title || 'Nova Demanda',
        theme: cardData.theme || '',
        copyText: 'Rascunho de copy em processamento. Escreva aqui as hashtags e legendas estruturadas.',
        artUrl: '',
        stage: cardData.stage || kanbanColumns[0]?.id || 'a_fazer',
        approvalStatus: 'pendente',
        createdBy: currentUser.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        projectId: activeProjectId !== 'all' ? activeProjectId : undefined,
        dueDate: cardData.dueDate,
        assignedTo: cardData.assignedTo,
        priorityName: cardData.priorityName || 'Média',
        priorityColor: cardData.priorityColor || '#3b82f6',
        description: cardData.description,
        figmaUrl: cardData.figmaUrl,
        subtasks: []
      };
      setCards(prev => [newCard, ...prev]);
      registerLog(newCard.id, `Criou a demanda: "${newCard.title}"`);
    }
  }, [currentUser, kanbanColumns, activeProjectId, registerLog]);"""

good = """  const handleSaveDemand = useCallback(async (cardData: Partial<DemandCard>) => {
    if (cardData.id) {
      // EDIT
      
      const updateCardRecursive = (cardsList: DemandCard[]): DemandCard[] => {
        return cardsList.map(c => {
          if (c.id === cardData.id) {
            // Removed spammy update log
            return { ...c, ...cardData, updatedAt: new Date().toISOString() };
          }
          if (c.subtasks && c.subtasks.length > 0) {
            return { ...c, subtasks: updateCardRecursive(c.subtasks) };
          }
          return c;
        });
      };

      setCards(prev => updateCardRecursive(prev));
    } else {
      // CREATE
      const cardId = generateId('card');
      const pId = activeProjectId !== 'all' ? activeProjectId : undefined;
      const project = pId ? projects.find(p => p.id === pId) : undefined;
      const isRedeSocial = project && project.name.toLowerCase().includes('rede social');
      
      const newCard: DemandCard = {
        id: cardId,
        brandId: cardData.brandId || 'gcr',
        title: cardData.title || 'Nova Demanda',
        theme: cardData.theme || '',
        copyText: 'Rascunho de copy em processamento. Escreva aqui as hashtags e legendas estruturadas.',
        artUrl: '',
        stage: cardData.stage || kanbanColumns[0]?.id || 'a_fazer',
        approvalStatus: 'pendente',
        createdBy: currentUser.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        projectId: pId,
        dueDate: cardData.dueDate,
        assignedTo: cardData.assignedTo,
        priorityName: cardData.priorityName || 'Média',
        priorityColor: cardData.priorityColor || '#3b82f6',
        description: cardData.description,
        figmaUrl: cardData.figmaUrl,
        subtasks: []
      };
      setCards(prev => [newCard, ...prev]);
      registerLog(cardId, `Criou a demanda: "${newCard.title}"`);

      // Auto-create Drive folder if "Rede Social"
      if (isRedeSocial) {
        try {
          const folder = await createDriveFolder(newCard.title);
          if (folder && folder.id) {
            setCards(prev => prev.map(c => 
              c.id === cardId ? { ...c, driveFolderId: folder.id, driveFolderUrl: folder.webViewLink } : c
            ));
            registerLog(cardId, `Pasta criada no Google Drive: ${newCard.title}`);
          }
        } catch (err) {
          console.error("Erro ao criar pasta no drive para demanda:", err);
        }
      }
    }
  }, [currentUser, kanbanColumns, activeProjectId, registerLog, projects]);"""

if bad in text:
    with open("src/contexts/AppContext.tsx", "w") as f:
        f.write(text.replace(bad, good))
    print("Success handleSaveDemand")
else:
    print("Could not find handleSaveDemand block")
