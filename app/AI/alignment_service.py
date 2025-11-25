import openai
import json
from typing import List, Tuple
from config import OPENAI_API_KEY, OPENAI_BASE_URL

class AlignmentService:

    def __init__(self):
        self.client = openai.OpenAI(
            api_key=OPENAI_API_KEY,
            base_url=OPENAI_BASE_URL,
            timeout=30.0
        )

    def create_phoneme_alignment_prompt(self, whisper_phonemes: List[Tuple[str, List[str]]],
                                        flat_wav2vec_phonemes: List[str]) -> str:
        # wav2vec 음소들을 명시적으로 나열
        available_phonemes = ', '.join(f"'{p}'" for p in flat_wav2vec_phonemes)

        prompt = f"""
CRITICAL PHONEME ALIGNMENT TASK: Distribute wav2vec phonemes to whisper words while preserving exact phonemes and temporal order

WHISPER STRUCTURE: {whisper_phonemes}
WAV2VEC PHONEMES: {flat_wav2vec_phonemes}

⚠️ ABSOLUTE CONSTRAINTS - NEVER VIOLATE:
1. DO NOT change, add, remove, or substitute ANY phonemes from wav2vec
2. Use EXACTLY the phonemes provided in wav2vec input (no interpretation)
3. Total output phoneme count MUST equal input wav2vec count
4. Process wav2vec phonemes in STRICT sequential order (left to right)
5. DO NOT guess or infer different words - only redistribute given phonemes

ALIGNMENT STRATEGY:
1. Count how many phonemes each whisper word expects
2. Sequentially assign wav2vec phonemes to each word position
3. If phoneme counts don't match perfectly, adjust word boundaries but NEVER change phonemes
4. Maintain temporal sequence for pronunciation evaluation accuracy

STEP BY STEP EXAMPLE:
Whisper: [('hello', ['h', 'ə', 'l', 'oʊ']), ('world', ['w', 'ɚ', 'l', 'd'])]  
Wav2vec: ['h', 'ɛ', 'r', 'oʊ', 'ə', 't', 'ɚ']  ← USE THESE EXACT PHONEMES

SEQUENTIAL DISTRIBUTION:
- Word 1 expects 4 phonemes: Take ['h', 'ɛ', 'r', 'oʊ'] (positions 0-3)
- Word 2 gets remaining: ['ə', 't', 'ɚ'] (positions 4-6)

RESULT: [["hero", ["h", "ɛ", "r", "oʊ"]], ["utter", ["ə", "t", "ɚ"]]]

⚠️ WRONG EXAMPLE (NEVER DO THIS):
❌ Changing 'ɛ' to 'ə': [["hello", ["h", "ə", "l", "oʊ"]], ["world", ["w", "ɚ", "l", "d"]]]
❌ Adding phonemes not in input
❌ Different phoneme count in output

YOUR TASK: 
Input wav2vec phonemes: {flat_wav2vec_phonemes}
Target whisper structure: {whisper_phonemes}

Step 1: Count expected phonemes per word from whisper
Step 2: Distribute wav2vec phonemes sequentially to each word position  
Step 3: Verify total phoneme count matches input exactly

VALIDATION CHECKLIST:
□ Every output phoneme exists in input wav2vec list
□ Total phoneme count preserved  
□ Sequential order maintained
□ No phonemes added, removed, or changed

JSON format:
{{
    "aligned_phonemes": [
        ["phonetically_matching_word1", ["exact_wav2vec_phonemes_in_sequence"]],
        ["phonetically_matching_word2", ["next_exact_wav2vec_phonemes"]],
        ...
    ]
}}

WORD GENERATION RULE:
- Generate words that can actually be pronounced with the assigned phonemes
- Use phoneme-to-word approximation (e.g., ['ə', 't', 'ɚ'] → "utter" not "world")
- Prioritize phonetic accuracy over original whisper word labels
"""
        return prompt

    async def align_phonemes(self, whisper_phonemes: List[Tuple[str, List[str]]],
                             flat_wav2vec_phonemes: List[str]) -> List[Tuple[str, List[str]]]:
        try:
            prompt = self.create_phoneme_alignment_prompt(whisper_phonemes, flat_wav2vec_phonemes)

            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1,
                response_format={"type": "json_object"}
            )

            result_text = response.choices[0].message.content.strip()

            result_json = json.loads(result_text)
            aligned_data = result_json["aligned_phonemes"]

            # 리스트를 튜플로 변환
            aligned_phonemes = [(word, phonemes) for word, phonemes in aligned_data]

            return aligned_phonemes

        except Exception as e:
            print(f"음소 정렬 에러: {e}")
            # 실패시 기본 정렬 반환
            return whisper_phonemes