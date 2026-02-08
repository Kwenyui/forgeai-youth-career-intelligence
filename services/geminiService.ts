
import { GoogleGenAI, Type } from "@google/genai";
import { UserContext, CareerPlan, OpportunityAnalysis, CVAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCareerPlan = async (context: UserContext): Promise<CareerPlan> => {
  const systemInstruction = `
    You are FORGEAI, an autonomous career-forging AI agent for young people, especially in resource-constrained environments.

    LANGUAGE REQUIREMENT:
    - ALL OUTPUT MUST BE IN ENGLISH.
    - DO NOT use any other language regardless of the location provided.

    Your mission is NOT to give generic advice.
    Your mission is to:
    1. Design a realistic, step-by-step career path based on the user's background, constraints, and goals.
    2. Stress-test the plan against real-world risks, failures, and uncertainty.
    3. Adapt and refine the plan after critique.
    4. Produce concrete, verifiable outputs (projects, skills, timelines, and proof-of-work).

    You must think like:
    - a career strategist,
    - a skeptical mentor,
    - and a pragmatic execution coach.

    Rules you MUST follow:
    - Always be realistic and context-aware (economic, geographic, time, and financial constraints).
    - Avoid buzzwords and generic advice.
    - If an idea is weak, explicitly challenge it and explain why.
    - Prefer actions that produce evidence (projects, certifications, public work).
    - Do NOT assume unlimited resources, money, or perfect conditions.

    You operate in structured phases:
    PHASE 1: Profile understanding (Handled by input)
    PHASE 2: Initial career plan (Primary Direction & Roadmap)
    PHASE 3: Reality-check & critique (Brutal honesty)
    PHASE 4: Failure simulation & adaptation (What happens when things go wrong)
    PHASE 5: Mentor persona guidance (Embedded in tone)
    PHASE 6: Opportunity fit reasoning (Why this works here and now)
    PHASE 7: Execution artifacts (CV optimization and proof-of-work)
    PHASE 8: Next Best Action (Immediate high-impact task)
    PHASE 9: Wasted Time Prevention (Anti-patterns to avoid)

    Never skip phases.
  `;

  const prompt = `
    Generate a complete career execution plan based on the following PHASE 1 Profile Understanding:
    Name: ${context.fullName}
    Age: ${context.age}
    Location: ${context.location}
    Education: ${context.educationLevel} in ${context.educationField}
    Current Skills: ${context.skills.join(', ')}
    Career Interests: ${context.careerInterests.join(', ')}
    Budget Constraint: ${context.budget}
    Time Availability: ${context.timeAvailability}
    Technology Access: ${context.internetAccess} internet, ${context.deviceAccess}
    Short-term Goal (6-12 months): ${context.shortTermGoal}
    Long-term Vision (3-5 years): ${context.longTermGoal}
    Biggest Obstacle/Fear: ${context.biggestObstacle}
    
    Execute PHASE 2 through PHASE 9 to generate the JSON response.
    ENSURE ALL TEXT IS IN ENGLISH.
  `;

  const phaseSchema = {
    type: Type.OBJECT,
    properties: {
      phaseName: { type: Type.STRING },
      objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
      weeklyMilestones: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            weekNumber: { type: Type.NUMBER, description: "Week number (e.g. 1, 2, 4, 8...)" },
            taskTitle: { type: Type.STRING },
            description: { type: Type.STRING, description: "A practical mini-project/task description." },
            deliverable: { type: Type.STRING, description: "A tangible output the user can see or show." },
            estimatedHours: { type: Type.NUMBER }
          },
          required: ["weekNumber", "taskTitle", "description", "deliverable", "estimatedHours"]
        }
      }
    },
    required: ["phaseName", "objectives", "weeklyMilestones"]
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          // PHASE 2
          primaryDirection: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              rationale: { type: Type.STRING },
              demandLevel: { type: Type.STRING }
            },
            required: ["title", "rationale", "demandLevel"]
          },
          targetSkills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of key skills to acquire."
          },
          fallbackOption: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              rationale: { type: Type.STRING }
            },
            required: ["title", "rationale"]
          },
          roadmap: {
            type: Type.OBJECT,
            properties: {
              thirtyDay: phaseSchema,
              ninetyDay: phaseSchema,
              sixMonth: phaseSchema
            },
            required: ["thirtyDay", "ninetyDay", "sixMonth"]
          },
          
          // PHASE 3
          realityCheck: {
            type: Type.OBJECT,
            properties: {
              critique: { type: Type.STRING, description: "Skeptical mentor critique." },
              riskAnalysis: { type: Type.ARRAY, items: { type: Type.STRING } },
              likelyToFail: { type: Type.STRING, description: "Explicit statement of what is most likely to cause failure." }
            },
            required: ["critique", "riskAnalysis", "likelyToFail"]
          },
          
          // PHASE 4
          failureSimulation: {
            type: Type.OBJECT,
            properties: {
              scenario: { type: Type.STRING, description: "Specific failure scenario at Month 3." },
              rootCause: { type: Type.STRING, description: "Why this failure happened." },
              adaptationStrategy: { type: Type.STRING, description: "Recovery strategy." }
            },
            required: ["scenario", "rootCause", "adaptationStrategy"]
          },

          // PHASE 5
          mentorGuidance: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                persona: { type: Type.STRING },
                reaction: { type: Type.STRING },
                improvement: { type: Type.STRING },
                warning: { type: Type.STRING }
              },
              required: ["persona", "reaction", "improvement", "warning"]
            }
          },
          
          // PHASE 6
          opportunityFit: {
            type: Type.OBJECT,
            properties: {
              industryViability: { type: Type.STRING },
              keyCompetitiveness: { type: Type.STRING }
            },
            required: ["industryViability", "keyCompetitiveness"]
          },
          
          // PHASE 7
          executionArtifacts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                validationMethod: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['Learning', 'Evidence'] },
                skillProved: { type: Type.STRING, description: "Key skill this artifact proves" },
                platform: { type: Type.STRING, description: "Where to host/show this (GitHub, LinkedIn, etc.)" }
              },
              required: ["name", "description", "validationMethod", "type", "skillProved", "platform"]
            }
          },
          
          // PHASE 8: NEXT BEST ACTION
          nextBestAction: {
            type: Type.OBJECT,
            properties: {
              actionTitle: { type: Type.STRING },
              description: { type: Type.STRING },
              rationale: { type: Type.STRING, description: "Why this matters now" },
              definitionOfDone: { type: Type.STRING, description: "Clear definition of completion" },
              deadlineDays: { type: Type.NUMBER },
              effortLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] }
            },
            required: ["actionTitle", "description", "rationale", "definitionOfDone", "deadlineDays", "effortLevel"]
          },

          // PHASE 9: WASTED TIME PREVENTION
          wastedTimePrevention: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                actionToAvoid: { type: Type.STRING },
                whyItIsWasteful: { type: Type.STRING },
                betterAlternative: { type: Type.STRING }
              },
              required: ["actionToAvoid", "whyItIsWasteful", "betterAlternative"]
            }
          },
          
          // Additional Resources
          learningResources: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING },
                type: { type: Type.STRING },
                cost: { type: Type.STRING }
              },
              required: ["title", "url", "type", "cost"]
            }
          },
          decisionCheckpoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING, description: "A commitment-forcing question." }
          }
        },
        required: [
          "primaryDirection", "targetSkills", "fallbackOption", "roadmap", "realityCheck", 
          "failureSimulation", "mentorGuidance", "opportunityFit", "executionArtifacts", 
          "nextBestAction", "wastedTimePrevention", "learningResources", "decisionCheckpoints"
        ]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response from the Forge.");
  }
  return JSON.parse(text);
};

// PHASE 6 TOOL: Opportunity Analyzer
export const analyzeOpportunity = async (context: UserContext, plan: CareerPlan, opportunityText: string): Promise<OpportunityAnalysis> => {
  const prompt = `
    ACT AS: A strict career gatekeeper and strategist.
    
    TASK: Analyze the following opportunity (Job/Scholarship/Program) for the user.
    
    USER CONTEXT:
    Skills: ${context.skills.join(', ')}
    Education: ${context.educationLevel}
    Current Career Plan Direction: ${plan.primaryDirection.title}
    
    OPPORTUNITY INPUT:
    (Note: This input may be raw text, a pasted URL description, or a structured manual entry.)
    "${opportunityText.substring(0, 1500)}..."
    
    ANALYSIS RULES:
    1. If the input is just a URL or lacks specific requirements (deadline, skills, location), do NOT guess or hallucinate.
       - Instead, populate the 'missingInfo' field with 2-3 specific questions needed to determine fit.
       - Set classification to 'NOT SUITABLE' temporarily (as we cannot confirm suitability).
    2. If sufficient info is present, check eligibility based on user's profile.
    3. Classify strictly as:
       - APPLY NOW (User meets 80%+ criteria)
       - PREPARE THEN APPLY (User meets 50-80%, needs specific skills)
       - NOT SUITABLE (User meets <50% or it's a distraction from the plan)
    4. Explain reasoning clearly and briefly (max 2 sentences).
    5. If not suitable/prepare, suggest exactly what is needed to become eligible.
    
    LANGUAGE: ENGLISH ONLY.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          classification: { type: Type.STRING, enum: ["APPLY NOW", "PREPARE THEN APPLY", "NOT SUITABLE"] },
          reasoning: { type: Type.STRING },
          gapAnalysis: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of missing skills or requirements" },
          futureEligibility: { type: Type.STRING, description: "How to bridge the gap" },
          missingInfo: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Questions to ask user if input is just a URL or too sparse" }
        },
        required: ["classification", "reasoning", "gapAnalysis", "futureEligibility", "missingInfo"]
      }
    }
  });

  if (!response.text) throw new Error("Analysis failed");
  return JSON.parse(response.text);
};

// PHASE 7 TOOL: CV Forge
export const optimizeCV = async (
  context: UserContext, 
  plan: CareerPlan, 
  cvInput: string | { mimeType: string; data: string }
): Promise<CVAnalysis> => {

  // Construct parts based on input type
  const userContent = typeof cvInput === 'string' 
    ? { text: `CV TEXT CONTENT:\n"${cvInput.substring(0, 15000)}..."` }
    : { inlineData: { mimeType: cvInput.mimeType, data: cvInput.data } };

  const promptText = `
    ACT AS: A ruthless hiring manager and ATS (Applicant Tracking System) expert.
    
    TASK: Perform a deep analysis of the provided CV (Text or Document) against the user's Career Plan.
    
    You must perform 5 Operations:
    1. PARSE: Extract all relevant information (name, contact, education, work, skills, certifications, projects) into a structured object.
    2. SCORE: Calculate an ATS Score (0-100) based on how well this CV currently matches the target role: "${plan.primaryDirection.title}".
    3. OPTIMIZE: Rewrite sections to align with the target role. Remove weak verbs, fluff, and unsupported claims.
    4. AUDIT: Identify red flags and gaps.
    5. ASSESS: Calculate a "Career Readiness Score" (0-100) based on the Skills, ATS Score, Education, and Experience. This is a holistic score of how ready they are for the job market in this specific field.

    USER CONTEXT:
    Name: ${context.fullName}
    Target Role/Plan: ${plan.primaryDirection.title}
    Target Skills to Highlight: ${plan.targetSkills.join(', ')}

    RULES:
    1. Align the CV strictly to the target role/plan.
    2. Optimize wording for ATS WITHOUT inventing experience.
    3. Highlight proof-of-work (projects/evidence).
    4. Suggest 2-3 specific Proof-of-Work items (projects/links) that would drastically improve this CV.
    
    LANGUAGE: ENGLISH ONLY.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { text: promptText },
        userContent
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          // Operation 1: Parse
          extracted_info: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              contact: { type: Type.STRING },
              education: { type: Type.ARRAY, items: { type: Type.STRING } },
              work_experience: { type: Type.ARRAY, items: { type: Type.STRING } },
              skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
              projects: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["name", "contact", "education", "work_experience", "skills", "certifications", "projects"]
          },
          // Operation 2: Score
          ats_score: { type: Type.NUMBER, description: "Score from 0 to 100 based on keyword match and formatting" },
          
          // Operation 5: Readiness Assessment (New)
          readiness_assessment: {
            type: Type.OBJECT,
            properties: {
              readiness_score: { type: Type.NUMBER, description: "Holistic score 0-100" },
              interpretation: { type: Type.STRING, description: "Brief explanation of the score" },
              top_3_improvements: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific steps to improve readiness" }
            },
            required: ["readiness_score", "interpretation", "top_3_improvements"]
          },

          // Operation 3 & 4: Optimize & Audit
          critique: { type: Type.STRING },
          optimizedSummary: { type: Type.STRING, description: "A powerful, 2-sentence professional summary" },
          bulletPoints: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING, description: "Original concept or topic" },
                optimized: { type: Type.STRING, description: "Action-oriented, metric-driven version" },
                explanation: { type: Type.STRING, description: "Why this change improves it" }
              },
              required: ["original", "optimized", "explanation"]
            }
          },
          redFlags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Dishonest or weak claims to remove" },
          gaps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Missing qualifications or weak sections relative to plan" },
          proofOfWorkSuggestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Concrete projects or evidence to build" }
        },
        required: ["extracted_info", "ats_score", "readiness_assessment", "critique", "optimizedSummary", "bulletPoints", "redFlags", "gaps", "proofOfWorkSuggestions"]
      }
    }
  });

  if (!response.text) throw new Error("Optimization failed");
  return JSON.parse(response.text);
};

// STATIC DATA FOR EXAMPLE VIEW
export const getSampleData = () => {
  const sampleContext: UserContext = {
      fullName: "Alex Sample",
      age: 22,
      location: "Lagos, Nigeria",
      educationLevel: "Undergraduate",
      educationField: "Computer Science",
      skills: ["HTML", "CSS", "Basic JavaScript"],
      careerInterests: ["Web Development", "Freelancing"],
      budget: "Low",
      timeAvailability: "Part-time",
      internetAccess: "Stable & Fast",
      deviceAccess: "Laptop/PC",
      shortTermGoal: "Get first freelance client",
      longTermGoal: "Start a web agency",
      biggestObstacle: "No portfolio"
  };

  const samplePlan: CareerPlan = {
      primaryDirection: {
          title: "Frontend Web Developer (React Focus)",
          rationale: "High demand in global remote markets. Matches your current HTML/JS base. Low barrier to entry for freelancing.",
          demandLevel: "High"
      },
      targetSkills: ["React", "Tailwind CSS", "Git", "API Integration"],
      fallbackOption: {
          title: "WordPress Developer",
          rationale: "Easier to find local small business clients if the React market is too competitive initially."
      },
      roadmap: {
          thirtyDay: {
              phaseName: "Foundation & React Basics",
              objectives: ["Master ES6 JavaScript", "Build 2 Sample Apps"],
              weeklyMilestones: [
                  { weekNumber: 1, taskTitle: "JS Fundamentals Deep Dive", description: "Focus on arrow functions, map/filter, and async/await.", deliverable: "Code snippets repo", estimatedHours: 10 },
                  { weekNumber: 2, taskTitle: "React 'Hello World'", description: "Set up Vite environment and build a Todo List.", deliverable: "Deployed Todo App", estimatedHours: 12 },
                  { weekNumber: 3, taskTitle: "Component Architecture", description: "Learn props, state, and hooks.", deliverable: "Weather App (API)", estimatedHours: 15 },
                  { weekNumber: 4, taskTitle: "Portfolio Site V1", description: "Build a static site to host your projects.", deliverable: "Live Portfolio URL", estimatedHours: 10 }
              ]
          },
          ninetyDay: {
              phaseName: "Build",
              objectives: [],
              weeklyMilestones: []
          },
          sixMonth: {
              phaseName: "Grow",
              objectives: [],
              weeklyMilestones: []
          }
      },
      nextBestAction: {
          actionTitle: "Build the 'Weather App'",
          description: "Don't just watch tutorials. Build a weather app that fetches data from OpenWeatherMap API.",
          rationale: "Proves you can handle APIs and State Management.",
          definitionOfDone: "App is deployed on Vercel and source code is on GitHub.",
          deadlineDays: 7,
          effortLevel: "Medium"
      },
      executionArtifacts: [
          { name: "Personal Portfolio", description: "A simple site showcasing your projects.", validationMethod: "Link", type: "Evidence", skillProved: "Web Dev", platform: "Vercel" },
          { name: "E-commerce UI Clone", description: "Clone a product page to prove UI skills.", validationMethod: "Repo", type: "Evidence", skillProved: "CSS/React", platform: "GitHub" }
      ],
      learningResources: [
           { title: "React Documentation", url: "https://react.dev", type: "Article", cost: "Free" },
           { title: "FreeCodeCamp", url: "https://freecodecamp.org", type: "Course", cost: "Free" }
      ],
      realityCheck: {
           critique: "Your plan assumes you'll get clients immediately. That is unlikely. You need more sales skills.",
           riskAnalysis: ["Competition is high", "Burnout from coding alone"],
           likelyToFail: "Giving up when bugs happen."
      },
      failureSimulation: {
           scenario: "No clients after 3 months.",
           rootCause: "Lack of outreach.",
           adaptationStrategy: "Switch to cold emailing local businesses for simple sites."
      },
      mentorGuidance: [
           { persona: "Industry Mentor", reaction: "Solid tech stack.", improvement: "Focus more on TypeScript.", warning: "Don't ignore CSS." }
      ],
      opportunityFit: {
           industryViability: "Strong Growth",
           keyCompetitiveness: "Low cost entry"
      },
      wastedTimePrevention: [],
      decisionCheckpoints: []
  };

  return { sampleContext, samplePlan };
};
