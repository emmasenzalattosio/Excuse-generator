export interface ExcuseRequest {
      target: string;
      situation: string;
      unhingedLevel: number;
      tone: string;
      previousExcuse?: string;
      tweak?: 'more_unhinged' | 'safer';
    }

    export interface ExcuseResponse {
      excuse: string;
      believabilityScore: number;
      riskWarning: string;
      followUpPlan: string;
    }