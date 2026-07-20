export const loadFromStorage = (key: string, defaultValue: any) => {
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Error reading localStorage key "${key}":`, error);
    return defaultValue;
  }
};

export const saveToStorage = (key: string, value: any) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Error setting localStorage key "${key}":`, error);
  }
};

export const generateId = (prefix?: string) => {
  return Math.random().toString(36).substring(2, 9);
};

export const formatTimestamp = (date?: Date) => {
  if (!date) date = new Date();
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const formatCommentDate = (dateString?: string) => {
  if (!dateString) dateString = new Date().toISOString();
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch (e) {
    return dateString;
  }
};

export const darkenColor = (color: string, amount: number) => {
  let colorValue = color.replace('#', '');
  if (colorValue.length === 3) {
    colorValue = colorValue.split('').map(c => c + c).join('');
  }
  const num = parseInt(colorValue, 16);
  const r = Math.max(Math.min((num >> 16) + amount, 255), 0);
  const b = Math.max(Math.min(((num >> 8) & 0x00FF) + amount, 255), 0);
  const g = Math.max(Math.min((num & 0x0000FF) + amount, 255), 0);
  return '#' + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0');
};

export const wrapText = (context: any, text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
  const words = text.split(' ');
  let line = '';

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = context.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      context.fillText(line, x, y);
      line = words[n] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  context.fillText(line, x, y);
};
