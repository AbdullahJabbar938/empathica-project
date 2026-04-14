// Update your local Reflection interface
export interface Reflection {
  id: string;
  _id?: string;
  userId?: string;
  content: string;
  text?: string;
  emotion: string;
  emotionLabel?: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
  date?: string;
  wordCount?: number; // Make optional with ?
  analysis?: {
    keywords: string[];
    entities: string[];
    summary?: string;
    recommendations?: string[];
  };
}