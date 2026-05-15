package com.paritosh.interviewmate.interview.dto;

import com.paritosh.interviewmate.interview.Interview;
import com.paritosh.interviewmate.interview.InterviewStatus;
import com.paritosh.interviewmate.interview.Question;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record InterviewView(
        UUID id,
        String role,
        String difficulty,
        int totalQuestions,
        InterviewStatus status,
        Integer overallScore,
        String summary,
        Instant createdAt,
        Instant completedAt,
        List<QuestionView> questions
) {
    public static InterviewView from(Interview i) {
        return new InterviewView(
                i.getId(),
                i.getRole(),
                i.getDifficulty(),
                i.getTotalQuestions(),
                i.getStatus(),
                i.getOverallScore(),
                i.getSummary(),
                i.getCreatedAt(),
                i.getCompletedAt(),
                i.getQuestions().stream().map(QuestionView::from).toList()
        );
    }

    public record QuestionView(
            UUID id,
            int position,
            String prompt,
            String userAnswer,
            Integer score,
            String feedback
    ) {
        public static QuestionView from(Question q) {
            return new QuestionView(
                    q.getId(),
                    q.getPosition(),
                    q.getPrompt(),
                    q.getUserAnswer(),
                    q.getScore(),
                    q.getFeedback()
            );
        }
    }
}
