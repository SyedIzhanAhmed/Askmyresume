import { GoogleGenAI, Type } from "@google/genai";
import { ExtractedResumeData, InterviewQuestionSet, TurnAnalysis, Difficulty } from "../types";

// Initialize Gemini Client
// NOTE: In a real production app, never expose API keys on the client side.
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });
const MODEL_NAME = 'gemini-2.5-flash-preview-09-2025';

export const parseResume = async (resumeInput: string | { data: string; mimeType: string }): Promise<ExtractedResumeData> => {
  try {
    let contents;
    
    if (typeof resumeInput === 'string') {
      contents = `Resume Text:\n${resumeInput}\n\nExtract the candidate's profile information.`;
    } else {
      contents = {
        parts: [
          { 
            inlineData: {
              mimeType: resumeInput.mimeType,
              data: resumeInput.data
            } 
          },
          { text: "Extract the candidate's profile information from this resume document." }
        ]
      };
    }

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: contents,
      config: {
        systemInstruction: "You are a specialized HR parsing engine. Your task is to extract all relevant information from the provided resume text and format it strictly according to the required JSON schema. Analyze the candidate's core technical skills, soft skills, and professional experience.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            candidateName: { type: Type.STRING, description: "Candidate's full name." },
            jobTitleTarget: { type: Type.STRING, description: "The primary job title sought based on the resume." },
            yearsOfExperience: { type: Type.NUMBER, description: "Total estimated years of professional work experience (integer)." },
            technicalSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of all hard technical skills."
            },
            softSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of soft skills."
            },
            keyProjects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  summary: { type: Type.STRING, description: "1-2 sentence summary of the project and its results." }
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as ExtractedResumeData;
    }
    throw new Error("Empty response from Gemini");
  } catch (error) {
    console.error("Error parsing resume:", error);
    throw error;
  }
};

export const generateQuestions = async (resumeData: ExtractedResumeData, difficulty: Difficulty): Promise<InterviewQuestionSet> => {
  try {
    const prompt = `Candidate Data: ${JSON.stringify(resumeData)}\nDifficulty Level: ${difficulty}\n\nBased on this candidate's profile, generate relevant interview questions.`;
    
    let difficultyContext = "";
    switch(difficulty) {
      case 'Easy':
        difficultyContext = "Focus on fundamental concepts, basic definitions, and simple scenario questions. Ideal for junior roles.";
        break;
      case 'Medium':
        difficultyContext = "Focus on standard industry questions, problem-solving, and practical application of skills. Ideal for mid-level roles.";
        break;
      case 'Hard':
        difficultyContext = "Focus on complex architectural scenarios, edge cases, deep technical internals, and challenging behavioral situations. Ideal for senior/lead roles.";
        break;
    }

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: `You are an expert technical interviewer. ${difficultyContext} Generate a total of 12 highly relevant interview questions, categorized into Technical, HR/Behavioral, and Project-based categories. Each question must be directly tailored to the candidate's provided skills.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questionSet: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING, enum: ["Technical", "HR/Behavioral", "Project/Experience"] },
                  skillArea: { type: Type.STRING, description: "The specific skill the question targets." },
                  questionText: { type: Type.STRING, description: "The full, tailored question." }
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as InterviewQuestionSet;
    }
    throw new Error("Empty response from Gemini");
  } catch (error) {
    console.error("Error generating questions:", error);
    throw error;
  }
};

export const analyzeAnswer = async (
  currentQuestion: string,
  userAnswer: string,
  resumeContext: ExtractedResumeData,
  nextQuestionText: string,
  difficulty: Difficulty
): Promise<TurnAnalysis> => {
  try {
    const prompt = `
      Current Question: "${currentQuestion}"
      Candidate Answer: "${userAnswer}"
      Difficulty Level: ${difficulty}
      Resume Context: ${JSON.stringify(resumeContext)}
      Next Question to Ask: "${nextQuestionText}" (If Next Question is "END", indicate end of interview).
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: "You are a professional lead interviewer named 'Gemini HR'. Analyze the user's answer. 1) Score the answer out of 10 based on the difficulty level. 2) Provide a concise analysis (2-3 sentences). 3) Provide an 'Ideal Answer' that would score 10/10. 4) Present the next question provided in the prompt.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scoreOutOf10: { type: Type.NUMBER },
            turnAnalysis: { type: Type.STRING, description: "2-3 sentence feedback on the submitted answer." },
            idealAnswer: { type: Type.STRING, description: "A concise, perfect 10/10 example answer for this question." },
            nextQuestion: { type: Type.STRING, description: "The next question string provided, or 'END'." }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as TurnAnalysis;
    }
    throw new Error("Empty response from Gemini");
  } catch (error) {
    console.error("Error analyzing answer:", error);
    throw error;
  }
};

export const generateFinalFeedback = async (transcript: string): Promise<{ score: number; feedback: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Candidate Interview Transcript:\n${transcript}`,
      config: {
        systemInstruction: "You are a Chief Technology Officer (CTO) providing final, high-level career coaching. Analyze the candidate's overall performance across the 12 questions. Provide a final score out of 100, and a summary of the candidate's strengths and three most critical areas for improvement regarding their job readiness. Return the response in Markdown format. The final score should be clearly stated.",
      }
    });

    const text = response.text || "";
    const scoreMatch = text.match(/Score:\s*(\d+)/i) || text.match(/(\d+)\/100/);
    const score = scoreMatch ? parseInt(scoreMatch[1]) : 0;

    return {
      score,
      feedback: text
    };
  } catch (error) {
    console.error("Error generating final feedback:", error);
    throw error;
  }
};
