import json
from typing import Dict, List

import openai
from models import GrammarCheck, ContextCheck, ReferenceAnswer, WordUsage
from config import OPENAI_API_KEY, OPENAI_BASE_URL


class ComprehensiveService:

    def __init__(self):
        self.client = openai.OpenAI(
            api_key=OPENAI_API_KEY,
            base_url=OPENAI_BASE_URL,
            timeout=30.0
        )

    async def comprehensive_analysis(
            self,
            text: str,
            words: List[str],
            keyword: str,
    ) -> Dict:

        if not text.strip():
            return {
                "grammar": GrammarCheck(
                    original="",
                    corrected="",
                    score=0,
                    errors=0,
                    feedback="텍스트가 비어있습니다."
                ),
                "context": ContextCheck(
                    original="",
                    corrected="",
                    score=0,
                    errors=0,
                    feedback="텍스트가 비어있습니다."
                ),
                "reference_answer": ReferenceAnswer(
                    content="정답란이 비었습니다.",
                    content_ko="정답란이 비었습니다."
                ),
                "word_usage": WordUsage(
                    usage_rate=0.0,
                    used_words=[],
                    unused_words=[],
                    total_words=0
                ),
            }

        words_str = ", ".join(words) if words else "no specific words provided"

        try:
            client = openai.OpenAI(
                api_key=OPENAI_API_KEY,
                base_url=OPENAI_BASE_URL,
                timeout=30.0
            )
            prompt = f"""
Task 1: COMPLETELY IGNORE the input text "{words_str}" Check grammar for this speech-to-text result: "{text}"
Task 2: COMPLETELY IGNORE the input text "{words_str}" Check context for this speech-to-text result: "{text}"
Task 3: COMPLETELY IGNORE the input text "{text}". keyword is "{keyword}" Create a reference answer using ONLY these words: {words_str}
Task 4. Word Usage Analysis:

For word usage, you must check EVERY word from the target list: [{words_str}]

For each target word, check if it appears in the speech text in ANY form:
- Exact match
- Plural forms (add s/es)
- Past tense (add ed/d)
- Present participle (add ing)
- Past participle
- Compound words containing the target word

After checking all words, divide them into two lists:
- used_words: target words that appear in the speech text
- unused_words: target words that do NOT appear in the speech text

If found in ANY form → add ORIGINAL word to used_words
If NOT found → add ORIGINAL word to unused_words

Example:
Target words: ["soccer", "play", "ball"]
Speech: "I like playing soccer"
Analysis:
- "soccer" found (exact) → add "soccer" to used_words
- "play" found (in "playing") → add "play" to used_words
- "ball" not found → add "ball" to unused_words
Result: used_words: ["soccer", "play"], unused_words: ["ball"]

Result: used_words: ["soccer", "play"], unused_words: ["ball"]


Respond in JSON format:
        {{
            "grammar": {{
                "score": 85,
                "corrected": "corrected grammar text here",
                "errors": 2,
                "feedback": "brief feedback about grammar quality in Korean"
            }},
            "context": {{
            "score": 90,
            "corrected": "corrected context text here",
            "errors": 1,
            "feedback": "brief feedback about context quality in Korean"
            }},
            "reference_answer":{{
                "content": "Use all the words provided by the user to create one or more English sentences that fit the context of the given '{keyword}'. Always respond in English only. All given words must appear in the sentences. The sentences must be grammatically correct, natural, and contextually appropriate. Do not provide any translation, explanation, or answer unrelated questions; output only the sentences.",
                "content_ko": "Translate the content field to Korean naturally from a Korean perspective. Always respond in Korean only"
            }},
            "word_usage": {{
                "usage_rate": 70.0,
                "used_words": ["soccer","playground"],
                "unused_words": ["Son", "ball"],
                "total_words": {len(words)}
            }}
        }}
        """

            response = client.chat.completions.create(
                model="gpt-4.1-mini",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                response_format={"type": "json_object"}
            )

            result = json.loads(response.choices[0].message.content)

            return {
                "grammar": GrammarCheck(
                    original=text,
                    corrected=result.get("grammar", {}).get("corrected", text),
                    score=result.get("grammar", {}).get("score", 0),
                    errors=result.get("grammar", {}).get("errors", 0),
                    feedback=result.get("grammar", {}).get("feedback", "검사 완료")
                ),
                "context": ContextCheck(
                    original=text,
                    corrected=result.get("context", {}).get("corrected", text),
                    score=result.get("context", {}).get("score", 0),
                    errors=result.get("context", {}).get("errors", 0),
                    feedback=result.get("context", {}).get("feedback", "검사 완료")
                ),
                "reference_answer": ReferenceAnswer(
                    content=result.get("reference_answer", {}).get("content", "참조 답안을 생성할 수 없습니다."),
                    content_ko=result.get("reference_answer", {}).get("content_ko", "참조 답안을 생성할 수 없습니다.")
                ),
                "word_usage": WordUsage(
                    usage_rate=result.get("word_usage", {}).get("usage_rate", 0.0),
                    used_words=result.get("word_usage", {}).get("used_words", []),
                    unused_words=result.get("word_usage", {}).get("unused_words", []),
                    total_words=result.get("word_usage", {}).get("total_words", len(words))
                ),
            }

        except Exception as e:
            error_msg = str(e)
            print(f"OpenAI API 에러: {error_msg}")

            return {
                "grammar": GrammarCheck(
                    original=text,
                    corrected=text,
                    score=0,
                    errors=0,
                    feedback=f"문법 검사 서비스 일시 중단: {error_msg}"
                ),
                "context": ContextCheck(
                    original=text,
                    corrected=text,
                    score=0,
                    errors=0,
                    feedback=f"문맥 검사 서비스 일시 중단: {error_msg}"
                ),
                "reference_answer": ReferenceAnswer(
                    content=f"문맥 검사 서비스 일시 중단: {error_msg}",
                    content_ko=f"문맥 검사 서비스 일시 중단: {error_msg}"
                ),
                "word_usage": WordUsage(
                    usage_rate=0.0,
                    used_words=[],
                    unused_words=[],
                    total_words=len(words) if words else 0
                ),
            }