package com.paritosh.interviewmate.interview.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;

public record StartInterviewRequest(
        @NotBlank String role,
        @NotBlank String difficulty,
        @Min(3) @Max(10) int totalQuestions
) {}
