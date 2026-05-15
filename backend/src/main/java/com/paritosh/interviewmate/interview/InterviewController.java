package com.paritosh.interviewmate.interview;

import com.paritosh.interviewmate.interview.dto.InterviewView;
import com.paritosh.interviewmate.interview.dto.StartInterviewRequest;
import com.paritosh.interviewmate.interview.dto.SubmitAnswerRequest;
import com.paritosh.interviewmate.user.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping
    public ResponseEntity<InterviewView> start(@AuthenticationPrincipal User user,
                                               @Valid @RequestBody StartInterviewRequest req) {
        return ResponseEntity.ok(interviewService.start(user, req));
    }

    @GetMapping
    public ResponseEntity<List<InterviewView>> list(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(interviewService.listForUser(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InterviewView> get(@AuthenticationPrincipal User user, @PathVariable UUID id) {
        return ResponseEntity.ok(interviewService.get(user, id));
    }

    @PostMapping("/{id}/questions/{qid}/answer")
    public ResponseEntity<InterviewView> answer(@AuthenticationPrincipal User user,
                                                @PathVariable UUID id,
                                                @PathVariable UUID qid,
                                                @Valid @RequestBody SubmitAnswerRequest req) {
        return ResponseEntity.ok(interviewService.submitAnswer(user, id, qid, req));
    }
}
