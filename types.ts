
export interface UserContext {
  fullName: string;
  age: number;
  location: string;
  educationLevel: string;
  educationField: string;
  skills: string[];
  careerInterests: string[];
  budget: string; // "Zero", "Low", "Moderate"
  timeAvailability: string; // "Part-time", "Full-time", "Weekends only"
  internetAccess: string;
  deviceAccess: string;
  shortTermGoal: string;
  longTermGoal: string;
  biggestObstacle: string;
}

export interface WeeklyTask {
  weekNumber: number;
  taskTitle: string;
  description: string;
  deliverable: string;
  estimatedHours: number;
}

export interface RoadmapPhase {
  phaseName: string; // "30-Day", "90-Day", "6-Month"
  objectives: string[];
  weeklyMilestones: WeeklyTask[];
}

export interface Resource {
  title: string;
  url: string;
  type: 'Video' | 'Course' | 'Article' | 'Tool';
  cost: string;
}

export interface RealityCheck {
  critique: string;
  riskAnalysis: string[];
  likelyToFail: string;
}

export interface FailureSimulation {
  scenario: string;
  rootCause: string;
  adaptationStrategy: string;
}

export interface ExecutionArtifact {
  name: string;
  description: string;
  validationMethod: string;
  type: 'Learning' | 'Evidence'; // Module C: Distinguish proof-of-work
  skillProved: string; // What specific skill does this validate?
  platform: string; // Where is it shown? (e.g. GitHub, LinkedIn, PDF, Portfolio)
}

export interface OpportunityFit {
  industryViability: string;
  keyCompetitiveness: string;
}

export interface MentorFeedback {
  persona: string;
  reaction: string;
  improvement: string;
  warning: string;
}

export interface NextBestAction {
  actionTitle: string;
  description: string;
  rationale: string; // Why it matters now
  definitionOfDone: string; // What "done" looks like
  deadlineDays: number;
  effortLevel: 'Low' | 'Medium' | 'High';
}

export interface AntiPattern {
  actionToAvoid: string;
  whyItIsWasteful: string;
  betterAlternative: string;
}

export interface CareerPlan {
  primaryDirection: {
    title: string;
    rationale: string;
    demandLevel: 'High' | 'Medium' | 'Emerging';
  };
  targetSkills: string[];
  fallbackOption: {
    title: string;
    rationale: string;
  };
  // Phase 3
  realityCheck: RealityCheck;
  // Phase 4
  failureSimulation: FailureSimulation;
  // Phase 5
  mentorGuidance: MentorFeedback[];
  // Phase 6
  opportunityFit: OpportunityFit;
  // Phase 7
  executionArtifacts: ExecutionArtifact[];
  // Phase 8 (Module B)
  nextBestAction: NextBestAction;
  // Phase 9 (Module G)
  wastedTimePrevention: AntiPattern[];
  
  roadmap: {
    thirtyDay: RoadmapPhase;
    ninetyDay: RoadmapPhase;
    sixMonth: RoadmapPhase;
  };
  learningResources: Resource[];
  decisionCheckpoints: string[];
}

// New Types for Interactive Tools
export interface OpportunityAnalysis {
  classification: 'APPLY NOW' | 'PREPARE THEN APPLY' | 'NOT SUITABLE';
  reasoning: string;
  gapAnalysis: string[]; // What is missing
  futureEligibility: string; // How to become eligible
  missingInfo?: string[]; // Module E: Questions to ask if input is sparse
}

export interface CVProfile {
  name: string;
  contact: string;
  education: string[];
  work_experience: string[];
  skills: string[];
  certifications: string[];
  projects: string[];
}

export interface ReadinessAssessment {
  readiness_score: number;
  interpretation: string;
  top_3_improvements: string[];
}

export interface CVAnalysis {
  // Parsing & Scoring (New)
  extracted_info: CVProfile;
  ats_score: number; // 0-100
  readiness_assessment: ReadinessAssessment; // New Metric

  // Optimization (Existing)
  critique: string; // General feedback
  optimizedSummary: string; // Better summary section
  bulletPoints: Array<{
    original: string; // or general topic if original not clear
    optimized: string; // Action-oriented, no fluff
    explanation: string; // Why this change improves it
  }>;
  redFlags: string[]; // Dishonest or inflated claims to remove
  gaps: string[]; // Module F: Specific missing qualifications or weak sections
  proofOfWorkSuggestions: string[]; // Module F: Concrete improvements to add
}

export interface UserFeedback {
  helpful: string;
  confusing: string;
  confidence: string;
  pace: string;
  timestamp: number;
}

export enum AppState {
  AUTH = 'AUTH',
  WELCOME = 'WELCOME',
  ONBOARDING = 'ONBOARDING',
  FORGING = 'FORGING',
  DASHBOARD = 'DASHBOARD',
  ADMIN = 'ADMIN',
  ABOUT = 'ABOUT'
}
