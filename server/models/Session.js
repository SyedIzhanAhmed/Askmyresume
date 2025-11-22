const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  date: { type: String, required: true },
  extractedInfo: {
    candidateName: String,
    jobTitleTarget: String,
    yearsOfExperience: Number,
    technicalSkills: [String],
    softSkills: [String],
    keyProjects: [{
      title: String,
      summary: String
    }]
  },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'] },
  questions: [{
    category: String,
    skillArea: String,
    questionText: String
  }],
  userAnswers: [{
    question: String,
    answer: String,
    analysis: String,
    idealAnswer: String,
    score: Number
  }],
  finalScore: Number,
  summaryFeedback: String,
  status: { type: String, enum: ['completed', 'in_progress'] }
});

module.exports = mongoose.model('Session', SessionSchema);