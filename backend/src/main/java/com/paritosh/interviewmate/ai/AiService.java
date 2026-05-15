package com.paritosh.interviewmate.ai;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@Slf4j
public class AiService {

    private final ChatClient chat;
    private final ObjectMapper mapper = new ObjectMapper();

    public AiService(ChatModel chatModel) {
        this.chat = ChatClient.builder(chatModel).build();
    }

    public List<String> generateQuestions(String role, String difficulty, int count) {
        String prompt = """
                You are an expert technical interviewer.
                Generate exactly %d interview questions for a candidate applying for the role: "%s".
                Difficulty: %s.
                Mix conceptual, problem-solving, and behavioural questions appropriate for the role.
                Keep each question concise (1-3 sentences) and self-contained.

                Respond with ONLY a JSON array of strings. No prose, no markdown, no code fences.
                Example: ["What is X?", "Explain Y.", "How would you design Z?"]
                """.formatted(count, role, difficulty);

        String raw = chat.prompt().user(prompt).call().content();
        log.debug("Question generation raw output: {}", raw);
        return parseJsonStringArray(raw, count);
    }

    public AnswerEvaluation evaluateAnswer(String role, String question, String answer) {
        String prompt = """
                You are an expert technical interviewer reviewing a candidate's answer.

                Role: %s
                Question: %s
                Candidate's answer: %s

                Evaluate the answer and respond with ONLY a JSON object (no prose, no markdown):
                {
                  "score": <integer 0-10>,
                  "feedback": "<2-4 sentences of constructive feedback on strengths and gaps>"
                }
                """.formatted(role, question, answer);

        String raw = chat.prompt().user(prompt).call().content();
        log.debug("Evaluation raw output: {}", raw);
        return parseEvaluation(raw);
    }

    public String summarize(String role, List<QuestionAnswer> qas, int overallScore) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < qas.size(); i++) {
            var qa = qas.get(i);
            sb.append("Q").append(i + 1).append(": ").append(qa.question()).append("\n");
            sb.append("Score: ").append(qa.score()).append("/10\n");
            sb.append("Feedback: ").append(qa.feedback()).append("\n\n");
        }
        String prompt = """
                You are a career coach. Summarize this mock interview for the candidate.
                Role: %s
                Overall score: %d/10

                Per-question results:
                %s

                Write a friendly, motivating summary in 3-5 sentences. Highlight 1-2 strengths and 1-2 specific areas to improve. Plain text only.
                """.formatted(role, overallScore, sb);
        return chat.prompt().user(prompt).call().content().trim();
    }

    private List<String> parseJsonStringArray(String raw, int expected) {
        String cleaned = stripCodeFences(raw);
        try {
            List<String> list = mapper.readValue(cleaned, mapper.getTypeFactory()
                    .constructCollectionType(List.class, String.class));
            if (list.size() > expected) return list.subList(0, expected);
            return list;
        } catch (Exception e) {
            log.warn("Failed to parse JSON array, falling back to line split", e);
            return cleaned.lines()
                    .map(String::trim)
                    .filter(l -> !l.isEmpty())
                    .map(l -> l.replaceFirst("^[-*•\\d.]+\\s*", "").replaceAll("^\"|\"$|^,|,$", ""))
                    .filter(l -> !l.isEmpty())
                    .limit(expected)
                    .toList();
        }
    }

    private AnswerEvaluation parseEvaluation(String raw) {
        String cleaned = stripCodeFences(raw);
        try {
            return mapper.readValue(cleaned, AnswerEvaluation.class);
        } catch (Exception e) {
            log.warn("Failed to parse evaluation JSON, using regex fallback", e);
            int score = extractScore(cleaned);
            return new AnswerEvaluation(score, cleaned);
        }
    }

    private String stripCodeFences(String s) {
        if (s == null) return "";
        String t = s.trim();
        if (t.startsWith("```")) {
            t = t.replaceFirst("^```[a-zA-Z]*\\s*", "");
            int end = t.lastIndexOf("```");
            if (end >= 0) t = t.substring(0, end);
        }
        return t.trim();
    }

    private int extractScore(String s) {
        Matcher m = Pattern.compile("\"?score\"?\\s*[:=]\\s*(\\d+)").matcher(s);
        if (m.find()) {
            int n = Integer.parseInt(m.group(1));
            return Math.max(0, Math.min(10, n));
        }
        return 5;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record AnswerEvaluation(int score, String feedback) {}

    public record QuestionAnswer(String question, String answer, int score, String feedback) {}
}
