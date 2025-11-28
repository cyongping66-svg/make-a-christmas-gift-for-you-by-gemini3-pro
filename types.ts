export enum ImageSize {
  Size_1K = "1K",
  Size_2K = "2K",
  Size_4K = "4K"
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export enum AppMode {
  VIEW = 'VIEW',
  CHAT = 'CHAT',
  IMAGE = 'IMAGE',
  TTS = 'TTS',
  WISHES = 'WISHES'
}

export interface ImageGenerationResult {
  imageUrl: string | null;
  loading: boolean;
  error: string | null;
}

export interface TTSResult {
  isPlaying: boolean;
  loading: boolean;
  error: string | null;
}