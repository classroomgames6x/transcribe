
export interface SpeakerTurn {
  speaker: string;
  timestamp: string;
  text: string;
  avatar?: string;
}

export interface TranscriptionRecord {
  id: string;
  fileName: string;
  fileSize: string;
  duration: string;
  dateAdded: string;
  status: 'Ready' | 'Processing' | 'Completed' | 'Failed';
  language: string;
  transcript: SpeakerTurn[];
  summary?: string;
  keyPoints?: string[];
  translation?: {
    [lang: string]: string;
  };
  chat?: ChatMessage[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
