package com.paritosh.interviewmate.interview;

import com.paritosh.interviewmate.ai.AiService;
import com.paritosh.interviewmate.interview.dto.InterviewView;
import com.paritosh.interviewmate.interview.dto.StartInterviewRequest;
import com.paritosh.interviewmate.interview.dto.SubmitAnswerRequest;
import com.paritosh.interviewmate.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final AiService aiService;

    @Transactional
    public InterviewView start(User user, StartInterviewRequest req) {
        List<String> prompts = aiService.generateQuestions(req.role(), req.difficulty(), req.totalQuestions());
        if (prompts.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Could not generate questions");
        }
        Interview interview = Interview.builder()
                .user(user)
                .role(req.role())
                .difficulty(req.difficulty())
                .totalQuestions(prompts.size())
                .status(InterviewStatus.IN_PROGRESS)
                .build();
        for (int i = 0; i < prompts.size(); i++) {
            interview.getQuestions().add(Question.builder()
                    .interview(interview)
                    .position(i + 1)
                    .prompt(prompts.get(i))
                    .build());
        }
        Interview saved = interviewRepository.save(interview);
        return InterviewView.from(saved);
    }

    @Transactional(readOnly = true)
    public List<InterviewView> listForUser(User user) {
        return interviewRepository.findByUserOrderByCreatedAtDesc(user)
                .stream().map(InterviewView::from).toList();
    }

    @Transactional(readOnly = true)
    public InterviewView get(User user, UUID id) {
        Interview interview = interviewRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Interview not found"));
        return InterviewView.from(interview);
    }

    @Transactional
    public InterviewView submitAnswer(User user, UUID interviewId, UUID questionId, SubmitAnswerRequest req) {
        Interview interview = interviewRepository.findByIdAndUser(interviewId, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Interview not found"));
        if (interview.getStatus() == InterviewStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Interview already completed");
        }
        Question question = interview.getQuestions().stream()
                .filter(q -> q.getId().equals(questionId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));

        AiService.AnswerEvaluation eval = aiService.evaluateAnswer(interview.getRole(), question.getPrompt(), req.answer());
        question.setUserAnswer(req.answer());
        question.setScore(eval.score());
        question.setFeedback(eval.feedback());

        boolean allAnswered = interview.getQuestions().stream().allMatch(q -> q.getScore() != null);
        if (allAnswered) {
            int total = interview.getQuestions().stream().mapToInt(Question::getScore).sum();
            int overall = Math.round((float) total / interview.getQuestions().size());
            List<AiService.QuestionAnswer> qas = new ArrayList<>();
            for (Question q : interview.getQuestions()) {
                qas.add(new AiService.QuestionAnswer(q.getPrompt(), q.getUserAnswer(), q.getScore(), q.getFeedback()));
            }
            String summary = aiService.summarize(interview.getRole(), qas, overall);
            interview.setOverallScore(overall);
            interview.setSummary(summary);
            interview.setStatus(InterviewStatus.COMPLETED);
            interview.setCompletedAt(Instant.now());
        }
        return InterviewView.from(interview);
    }
}
