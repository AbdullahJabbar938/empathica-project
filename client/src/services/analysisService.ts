import { api } from './api';

export interface AnalyzeTextRequest {
  text: string;
}

export interface AnalyzeTextResponse {
  success: boolean;
  emotion: string;
  confidence: number;
  sentiment: string;
  summary: string;
  source?: string;
  processingTime?: number;
  advancedAIAvailable?: boolean;
  fallbackReason?: string;
  error?: boolean;
}

export const analysisApi = api.injectEndpoints({
  endpoints: (builder) => ({
    analyzeText: builder.mutation<AnalyzeTextResponse, AnalyzeTextRequest>({
      query: (data) => ({
        url: '/reflections/analyze',
        method: 'POST',
        body: data,
      }),
    }),
  }),
  overrideExisting: true,
});

export const { useAnalyzeTextMutation } = analysisApi;