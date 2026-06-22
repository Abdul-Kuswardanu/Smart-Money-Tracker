// types.ts
export interface Transaction {
  id: number;
  user_id: number;
  amount: number;
  category: string;
  description: string;
  created_at: string;
}

export interface GeminiResponse {
  amount: number;
  category: string;
  description: string;
  success: boolean;
  error?: string;
  rawResponse?: string;
  rawRequestPayload?: string;
}

export interface CodeTemplate {
  name: string;
  filename: string;
  language: string;
  code: string;
  description: string;
  icon: string;
}
