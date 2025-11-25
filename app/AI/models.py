from pydantic import BaseModel
from typing import List, Tuple


class PhonemeAnalysis(BaseModel):
    target: str
    actual: str
    score: float
    feedback: str

class WordAnalysis(BaseModel):
    answer: str
    submit: str
    score: float
    feedback: str
    phonemes: List[PhonemeAnalysis]

class RecognizedText(BaseModel):
    whisper: str
    wav2vec: str

class GrammarCheck(BaseModel):
    original: str = ""
    corrected: str = ""
    score: int = 0
    errors: int = 0
    feedback: str = ""

class ContextCheck(BaseModel):
    original: str = ""
    corrected: str = ""
    score: int = 0
    errors: int = 0
    feedback: str = ""

class ReferenceAnswer(BaseModel):
    content: str = ""
    content_ko: str = ""

class FeedbackData(BaseModel):
    strengths: List[str] =[]
    improvements: List[str] = []

class EvaluationResponse(BaseModel):
    whisper_result: dict
    wav2vec_result: dict
    whisper_phonemes: List[Tuple[str, List[str]]]
    wav2vec_phonemes: List[Tuple[str, List[str]]]
    real_wav2vec_phonemes: List[str]
    aligned_wav2vec_phonemes: List[Tuple[str, List[str]]]

class WordUsage(BaseModel):
    usage_rate: float = 0.0
    used_words: List[str] = []
    unused_words: List[str] = []
    total_words: int = 0

class Result(BaseModel):
    overall_score: float = 0.0
    recognized_text: RecognizedText
    word_analysis: List[WordAnalysis] = []
    grammar_check: GrammarCheck = GrammarCheck()
    context_check: ContextCheck = ContextCheck()
    reference_answer: ReferenceAnswer = ReferenceAnswer()
    word_usage: WordUsage = WordUsage()
    feedback: FeedbackData = FeedbackData()

class ResultShadowing(BaseModel):
    overall_score: float = 0.0
    recognized_text: RecognizedText
    word_analysis: List[WordAnalysis] = []
    feedback: FeedbackData = FeedbackData()