export interface Question {
  id: string;
  question: string;
  options: string[];
  allowCustom: boolean;
  category: string;
}

export interface Answer {
  questionId: string;
  question: string;
  answer: string;
  timestamp: number;
}

export interface CareerNode {
  id: string;
  title: string;
  description: string;
  nextSteps?: string[];
  skills?: string[];
  potential?: string;
  timeframe?: string;
  requirements?: string[];
  opportunities?: string[];
  isEditable?: boolean;
  isExpanded?: boolean;
  parentId?: string | null;
}

export interface MindMapData {
  nodes: CareerNode[];
  currentPosition: string;
}

export interface Session {
  id: number;
  user_name: string;
  current_status: string;
  answers: Record<string, Answer>;
  mind_map_data: MindMapData;
  created_at: string;
  updated_at: string;
}

export interface NodeDialogData {
  node: CareerNode;
  type: 'expand' | 'edit' | 'ask';
}

export interface SessionNote {
  id: string;
  session_id: number;
  user_id: string;
  node_title: string;
  question: string;
  answer: string;
  tips?: string[];
  resources?: string[];
  created_at: string;
}
