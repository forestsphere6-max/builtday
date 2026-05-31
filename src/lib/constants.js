export const STARTUP_MILESTONES = [
  { id: 'idea',       emoji: '💡', label: 'Had the Idea',     color: '#f5a623' },
  { id: 'mvp',        emoji: '🔨', label: 'Built MVP',         color: '#f5a623' },
  { id: 'launched',   emoji: '🚀', label: 'Launched',          color: '#f5a623' },
  { id: 'first_user', emoji: '👤', label: 'First User',        color: '#f5a623' },
  { id: '10_users',   emoji: '✌️', label: '10 Users',          color: '#f5a623' },
  { id: '100_users',  emoji: '💯', label: '100 Users',         color: '#f5a623' },
  { id: 'revenue',    emoji: '💰', label: 'First Revenue',     color: '#f5a623' },
  { id: '1k_users',   emoji: '📈', label: '1K Users',          color: '#f5a623' },
  { id: 'fire_sale',  emoji: '🔥', label: 'Fire Sale',         color: '#f5a623' },
  { id: 'press',      emoji: '📰', label: 'Press Coverage',    color: '#f5a623' },
  { id: 'award',      emoji: '🏆', label: 'Won Grant / Award', color: '#f5a623' },
  { id: 'partnership',emoji: '🤝', label: 'Partnership',       color: '#f5a623' },
  { id: 'pivoted',    emoji: '🔄', label: 'Pivoted',           color: '#f5a623' },
  { id: 'acquired',   emoji: '🤑', label: 'Acquired',          color: '#f5a623' },
  { id: 'shutdown',   emoji: '💀', label: 'Shut Down',         color: '#f5a623' },
];

export const NOTES_MILESTONES = [
  { id: 'started',       emoji: '📖', label: 'Started Learning',  color: '#2dd4bf' },
  { id: 'first_project', emoji: '🏗️', label: 'First Project',     color: '#2dd4bf' },
  { id: 'stuck',         emoji: '😵', label: 'Hit a Wall',        color: '#2dd4bf' },
  { id: 'breakthrough',  emoji: '⚡', label: 'Breakthrough',      color: '#2dd4bf' },
  { id: 'course_done',   emoji: '✅', label: 'Completed Course',  color: '#2dd4bf' },
  { id: 'certificate',   emoji: '🎓', label: 'Earned Certificate',color: '#2dd4bf' },
  { id: 'taught',        emoji: '👨‍🏫', label: 'Taught Someone',    color: '#2dd4bf' },
  { id: 'published',     emoji: '📝', label: 'Published Notes',   color: '#2dd4bf' },
  { id: 'hired',         emoji: '💼', label: 'Got Hired',         color: '#2dd4bf' },
  { id: 'mentoring',     emoji: '🌱', label: 'Started Mentoring', color: '#2dd4bf' },
  { id: 'streak_30',     emoji: '🗓️', label: '30-Day Streak',     color: '#2dd4bf' },
  { id: 'streak_100',    emoji: '🔥', label: '100-Day Streak',    color: '#2dd4bf' },
];

export const getMilestones = (type) =>
  type === 'startup' ? STARTUP_MILESTONES : NOTES_MILESTONES;

export const getMilestoneById = (type, id) =>
  getMilestones(type).find((m) => m.id === id);

export const REACTIONS = {
  startup: {
    positive: { id: 'inspired', emoji: '🚀', label: 'Inspired' },
    negative: { id: 'common',   emoji: '😑', label: 'Common'   },
  },
  notes: {
    positive: { id: 'helpful', emoji: '💡', label: 'Helpful' },
    negative: { id: 'simple',  emoji: '😵', label: 'Simple'  },
  },
};
