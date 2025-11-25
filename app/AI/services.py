
from fastapi import UploadFile
from typing import List, Tuple
import torch
import librosa
from utils.audio_util import save_upload_file
from utils.ipa_util import text_to_word_phonemes
from models import EvaluationResponse, WordAnalysis, FeedbackData, PhonemeAnalysis
from utils.ipa_util import convert_to_ipa, text_to_flat_phonemes
from alignment_service import AlignmentService
import os

PHONEME_SIMILARITY = {
    ('p', 'b'): 0.8, ('t', 'd'): 0.8, ('k', 'g'): 0.8,
    ('f', 'v'): 0.8, ('s', 'z'): 0.8, ('ʃ', 'ʒ'): 0.8,
    ('θ', 'ð'): 0.8, ('θ', 's'): 0.6, ('ð', 'z'): 0.6,
    ('r', 'l'): 0.7, ('m', 'n'): 0.7, ('n', 'ŋ'): 0.7,
    ('i', 'ɪ'): 0.8, ('u', 'ʊ'): 0.8, ('ɑ', 'ə'): 0.7,
    ('e', 'ɛ'): 0.8, ('o', 'ɔ'): 0.8, ('æ', 'ɛ'): 0.7,
    ('ə', 'ɚ'): 0.9, ('eɪ', 'e'): 0.7, ('oʊ', 'o'): 0.7,
    ('r', 'l'): 0.4, ('f', 'p'): 0.3, ('v', 'b'): 0.3,
    ('θ', 's'): 0.4, ('ð', 'd'): 0.4
}

class SpeechService:

    def __init__(self):
        from config import whisper_model, wav2vec_processor, wav2vec_model, g2p
        self.whisper_model = whisper_model
        self.wav2vec_processor = wav2vec_processor
        self.wav2vec_model = wav2vec_model
        self.g2p = g2p
        self.alignment_service=AlignmentService()

    async def process_whisper(self, file_path: str) -> Tuple[str, List[Tuple[str, List[str]]]]:
        """Whisper 모델로 음성 인식 및 IPA 변환"""
        try:
            # Whisper 음성 인식
            whisper_result = self.whisper_model.transcribe(file_path, language="en")
            whisper_text = whisper_result["text"].strip()

            # IPA 변환
            whisper_phonemes = text_to_word_phonemes(whisper_text, self.g2p)

            return whisper_text, whisper_phonemes

        except Exception as e:
            print(f"Whisper 처리 에러: {e}")
            raise

    async def process_wav2vec(self, file_path: str) -> Tuple[str, List[Tuple[str, List[str]]], List[str]]:
        """Wav2vec 모델로 음성 인식 및 IPA 변환"""
        try:
            # 오디오 로드
            speech, _ = librosa.load(file_path, sr=16000)

            # Wav2vec 전처리
            input_values = self.wav2vec_processor(
                speech,
                sampling_rate=16000,
                return_tensors="pt"
            ).input_values

            # Wav2vec 추론
            with torch.no_grad():
                logits = self.wav2vec_model(input_values).logits

            predicted_ids = torch.argmax(logits, dim=-1)
            wav2vec_text = self.wav2vec_processor.decode(predicted_ids[0]).strip()

            # IPA 변환
            wav2vec_phonemes = text_to_word_phonemes(wav2vec_text, self.g2p)
            real_wav2vec_phonemes = text_to_flat_phonemes(wav2vec_text,self.g2p)
            print(f"직접 음소만 추출 -> : {real_wav2vec_phonemes}" )
            # vocab = self.wav2vec_processor.tokenizer.get_vocab()
            # reverse_vocab = {v: k for k, v in vocab.items()}
            #
            # phoneme_sequence = []
            # for token_id in predicted_ids[0].cpu().numpy():
            #     if token_id in reverse_vocab:
            #         token = reverse_vocab[token_id]
            #         if not token.startswith('<') and not token.startswith('|'):
            #             phoneme_sequence.append(token.upper())  # ARPABET은 대문자
            #
            # print(f"Wav2vec 직접 음소 추출: {phoneme_sequence}")
            # ipa_phonemes = convert_to_ipa(phoneme_sequence)
            # print(f"Wav2vec 직접 음소 추출 -> IPA: {ipa_phonemes}")

            return wav2vec_text, wav2vec_phonemes ,real_wav2vec_phonemes

        except Exception as e:
            print(f"Wav2vec 처리 에러: {e}")
            raise

    async def process_both_models(self, file: UploadFile) -> EvaluationResponse:
        """두 모델 모두 처리"""
        tmp_file_path = None

        try:
            # 파일 저장
            tmp_file_path = await save_upload_file(file)

            # Whisper 처리
            print("Whisper 처리 시작...")
            whisper_text, whisper_phonemes = await self.process_whisper(tmp_file_path)
            print(f"Whisper 결과: {whisper_text}")
            print(f"Whisper 결과: {whisper_phonemes}")

            # Wav2vec 처리
            print("Wav2vec 처리 시작...")
            wav2vec_text, wav2vec_phonemes, real_wav2vec_phonemes = await self.process_wav2vec(tmp_file_path)
            print(f"Wav2vec 결과: {wav2vec_text}")
            print(f"Wav2vec 결과: {wav2vec_phonemes}")

            print("GPT를 이용한 음소 정렬 시작")
            aligned_wav2vec_phonemes = await self.alignment_service.align_phonemes(
                whisper_phonemes,
                real_wav2vec_phonemes
            )
            print(f"정렬된 Wav2vec 결과: {aligned_wav2vec_phonemes}")

            return EvaluationResponse(
                whisper_result={"text": whisper_text},
                wav2vec_result={"text": wav2vec_text},
                whisper_phonemes=whisper_phonemes,
                wav2vec_phonemes=wav2vec_phonemes,
                real_wav2vec_phonemes = real_wav2vec_phonemes,
                aligned_wav2vec_phonemes=aligned_wav2vec_phonemes
            )

        finally:
            # 임시 파일 정리
            if tmp_file_path and os.path.exists(tmp_file_path):
                os.unlink(tmp_file_path)

    def calculate_phoneme_similarity(self, p1: str , p2: str) -> float:
        if p1 == p2:
            return 1.0

        if p2 == "missing":
            return 0.3

        pair = (p1, p2) if (p1, p2) in PHONEME_SIMILARITY else (p2, p1)
        return PHONEME_SIMILARITY.get(pair, 0.1)

    def get_feedback(self,score: float) -> str:
        """점수에 따른 피드백 생성"""
        if score >= 90: return "완벽합니다"
        elif score >= 80: return "매우 좋습니다"
        elif score >= 70: return "좋습니다"
        elif score >= 60: return "괜찮습니다. 조금만 더 연습해보세요"
        else: return "더 연습이 필요합니다"

    def generate_feedback_data(self,word_analysis: List[WordAnalysis], overall_score: float) -> FeedbackData:
        strengths = []
        improvements = []

        good_words = [w for w in word_analysis if w.score >= 80]
        if good_words:
            strengths.append(f"{len(good_words)}개 단어를 정확하게 발음했습니다")

        if overall_score >= 80:
            strengths.append("전반적인 발음이 우수합니다")


        weak_words = [w for w in word_analysis if w.score < 60]
        if weak_words:
            improvements.append(f"'{', '.join([w.answer for w in weak_words[:3]])}' 단어를 더 연습해보세요")

        if overall_score < 70:
            improvements.append("꾸준한 연습으로 더 나아질 수 있습니다")

        return FeedbackData(
            strengths = strengths or ["발음 연습을 시작하는 것만으로도 훌륭합니다"],
            improvements = improvements or ["현재 수준을 유지하며 계속 연습해보세요"]
        )

    def evaluate_pronunciation(self, whisper_phonemes: List[Tuple[str, List[str]]],
                               aligned_wav2vec_phonemes: List[Tuple[str,List[str]]]) -> Tuple[List[WordAnalysis],float,FeedbackData]:

        word_analysis=[]

        for i in range(len(whisper_phonemes)):
            whisper_word , whisper_word_phonemes = whisper_phonemes[i]

            if i < len(aligned_wav2vec_phonemes):
                wav2vec_word, wav2vec_word_phonemes = aligned_wav2vec_phonemes[i]
            else:
                wav2vec_word, wav2vec_word_phonemes = "missing", ["missing"] * len(whisper_word_phonemes)

            phoneme_results=[]
            total_score = 0.0

            for j , target_phoneme in enumerate(whisper_word_phonemes):
                if j < len(wav2vec_word_phonemes):
                    actual_phoneme = wav2vec_word_phonemes[j]
                else:
                    actual_phoneme = "missing"

                score = self.calculate_phoneme_similarity(target_phoneme,actual_phoneme)*100

                phoneme_results.append(PhonemeAnalysis(
                    target=target_phoneme,
                    actual=actual_phoneme if actual_phoneme != "missing" else "?",
                    score=round(score, 1),
                    feedback=self.get_feedback(score)
                ))
                total_score += score


            word_score = total_score / len(phoneme_results) if phoneme_results else 0.0

            word_analysis.append(WordAnalysis(
                answer=whisper_word,
                submit=wav2vec_word if wav2vec_word != "missing" else "",
                score=round(word_score, 1),
                feedback=self.get_feedback(word_score),
                phonemes=phoneme_results
            ))


        overall_score = sum(w.score for w in word_analysis) / len(word_analysis) if word_analysis else 0.0
        feedback = self.generate_feedback_data(word_analysis, overall_score)

        return word_analysis, round(overall_score, 1), feedback