import { Brand, UserProfile, ProjectItem, DemandCard, ChangeLog, NotificationItem, DemandComment, KanbanColumn, SavedTemplate, AutomationRule } from '../types';

export const INITIAL_BRANDS: Brand[] = [
  {
    id: 'gcr', name: 'Grupo Gcr', tagline: '',
    primaryColor: '#000000', secondaryColor: '#333333', backgroundColor: '#ffffff', textColor: '#000000',
    colorTokens: [], fontFamily: 'Inter', fontStyle: 'sans', typographyTokens: [], logoPlaceholder: 'GCR', logoUsageNotes: '', voiceExamples: [],
    voiceGuidelines: '', checklist: []
  },
  {
    id: 'copicont', name: 'Gioppo&Conti', tagline: '',
    primaryColor: '#000000', secondaryColor: '#333333', backgroundColor: '#ffffff', textColor: '#000000',
    colorTokens: [], fontFamily: 'Inter', fontStyle: 'sans', typographyTokens: [], logoPlaceholder: 'G&C', logoUsageNotes: '', voiceExamples: [],
    voiceGuidelines: '', checklist: []
  },
  {
    id: 'tavares', name: 'Tavares&Schalch', tagline: '',
    primaryColor: '#000000', secondaryColor: '#333333', backgroundColor: '#ffffff', textColor: '#000000',
    colorTokens: [], fontFamily: 'Inter', fontStyle: 'sans', typographyTokens: [], logoPlaceholder: 'T&S', logoUsageNotes: '', voiceExamples: [],
    voiceGuidelines: '', checklist: []
  },
  {
    id: 'lcr', name: 'LCR Direito aéreo', tagline: '',
    primaryColor: '#000000', secondaryColor: '#333333', backgroundColor: '#ffffff', textColor: '#000000',
    colorTokens: [], fontFamily: 'Inter', fontStyle: 'sans', typographyTokens: [], logoPlaceholder: 'LCR', logoUsageNotes: '', voiceExamples: [],
    voiceGuidelines: '', checklist: []
  },
  {
    id: 'lopes', name: 'Lopes Mundi', tagline: '',
    primaryColor: '#000000', secondaryColor: '#333333', backgroundColor: '#ffffff', textColor: '#000000',
    colorTokens: [], fontFamily: 'Inter', fontStyle: 'sans', typographyTokens: [], logoPlaceholder: 'Lopes', logoUsageNotes: '', voiceExamples: [],
    voiceGuidelines: '', checklist: []
  }
];
export const USERS: UserProfile[] = [
  { id: '1', name: 'User', email: 'user@example.com', avatarColor: '#3B82F6', role: 'admin' }
];
export const INITIAL_PROJECTS: ProjectItem[] = [];
export const INITIAL_CARDS: DemandCard[] = [];
export const INITIAL_LOGS: ChangeLog[] = [];
export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];
export const INITIAL_COMMENTS: Record<string, DemandComment[]> = {};
export const INITIAL_COLUMNS: KanbanColumn[] = [];
export const INITIAL_STATUSES = ['To Do', 'In Progress', 'Done'];
export const INITIAL_PRIORITIES = ['Low', 'Medium', 'High'];
export const INITIAL_TEMPLATES: SavedTemplate[] = [];
export const INITIAL_AUTOMATIONS: AutomationRule[] = [];
