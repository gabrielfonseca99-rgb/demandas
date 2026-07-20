import fs from 'fs';

let content = fs.readFileSync('src/components/tabs/StoriesGenerator.tsx', 'utf-8');

content = content.replace(/StoriesGenerator/g, 'ReelsGenerator');
content = content.replace(/storyBrandId/g, 'generatorBrandId');
content = content.replace(/setStoryBrandId/g, 'setGeneratorBrandId');
content = content.replace(/Gerador de Stories/g, 'Gerador de Capas');
content = content.replace(/Baixar Story/g, 'Baixar Capa');

// Change the file being exported via export const
// It's already replaced by the regex above, e.g., export const ReelsGenerator ...

fs.writeFileSync('src/components/tabs/ReelsGenerator.tsx', content, 'utf-8');
console.log('Done replacing content.');
