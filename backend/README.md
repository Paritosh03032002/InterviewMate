# InterviewMate — Backend

Spring Boot 3.3 / Java 21 REST API. See the [top-level README](../README.md) for full project overview.

## Run

```bash
docker compose up -d                          # from project root
export OPENAI_API_KEY=sk-...
./mvnw spring-boot:run
```

API at `http://localhost:8080`.

## Test the API

```bash
# register
curl -X POST http://localhost:8080/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@example.com","password":"hunter2hunter2","name":"Demo"}'

# start interview (use token from register response)
curl -X POST http://localhost:8080/api/interviews \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{"role":"Java Backend Developer","difficulty":"Medium","totalQuestions":5}'
```
