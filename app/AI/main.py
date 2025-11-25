
from fastapi import FastAPI, File, Form, UploadFile, HTTPException,Query
from typing import List
import os
from youtube_transcript_api import YouTubeTranscriptApi
from utils.audio_util import save_upload_file
from comprehensive_service import ComprehensiveService
from models import EvaluationResponse, Result, RecognizedText, ResultShadowing
from services import SpeechService
from utils.ipa_util import text_to_word_phonemes

app = FastAPI(
    title="NewSpeaking",
    description="Whisper + Wav2Vec를 이용한 자유 발화 음소 단위 발음 평가 서비스"
)

# 서비스 인스턴스
speech_service = None

@app.on_event("startup")
async def load_models():
    """모델 로딩"""
    import nltk
    import config
    import torch
    global speech_service
    from torch.quantization import quantize_dynamic

    # NLTK 데이터 다운로드
    nltk_data_dir = '~/nltk_data'
    os.makedirs(nltk_data_dir, exist_ok=True)
    nltk.data.path.insert(0, nltk_data_dir)

    required_data = [
        ('taggers/averaged_perceptron_tagger', 'averaged_perceptron_tagger'),
        ('taggers/averaged_perceptron_tagger_eng', 'averaged_perceptron_tagger_eng'),
        ('corpora/cmudict', 'cmudict'),
        ('tokenizers/punkt', 'punkt')
    ]

    for data_path, data_name in required_data:
        try:
            nltk.data.find(data_path)
            print(f"NLTK {data_name}: 이미 설치됨")
        except LookupError:
            print(f"NLTK {data_name} 다운로드 중...")
            nltk.download(data_name, download_dir=nltk_data_dir, quiet=True)

    try:
        # 모델 로딩
        import whisper

        # 1. 원본 모델 로드
        whisper_model_original = whisper.load_model("small.en")


        print("Whisper 모델 양자화 중...")


        if hasattr(whisper_model_original, 'encoder'):
            whisper_model_original.encoder = quantize_dynamic(
                whisper_model_original.encoder,
                {torch.nn.Linear, torch.nn.Conv1d},
                dtype=torch.qint8
            )
            print("Encoder 양자화 완료")


        if hasattr(whisper_model_original, 'decoder'):
            whisper_model_original.decoder = quantize_dynamic(
                whisper_model_original.decoder,
                {torch.nn.Linear},
                dtype=torch.qint8
            )
            print("Decoder 양자화 완료")


        config.whisper_model = whisper_model_original


        from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
        from g2p_en import G2p

        config.wav2vec_processor = Wav2Vec2Processor.from_pretrained("facebook/wav2vec2-base-960h")

        original_wav2vec_model = Wav2Vec2ForCTC.from_pretrained("facebook/wav2vec2-base-960h")
        config.wav2vec_model = quantize_dynamic(
            original_wav2vec_model,
            {torch.nn.Linear, torch.nn.Conv1d},  # Linear와 Conv1d 레이어 양자화
            dtype=torch.qint8
        )
        config.g2p = G2p()
        speech_service = SpeechService()
        print("모델 로딩 완료")
    except Exception as e:
        print(f"모델 로딩 실패: {e}")

@app.post("/evaluation", response_model=Result)
async def evaluation(
        file: UploadFile = File(...),
        words: List[str] = Form(...),
        keyword: str = Form(...)
):
    try:
        print(f"평가 요청 - 키워드: {keyword}, 단어: {words}")

        evaluation_result = await speech_service.process_both_models(file)

        print("발음 평가 시작")
        word_analysis, overall_score, feedback = speech_service.evaluate_pronunciation(
            evaluation_result.whisper_phonemes,
            evaluation_result.aligned_wav2vec_phonemes
        )

        print("종합 평가 시작")
        comprehensive_service = ComprehensiveService()
        comprehensive_result = await comprehensive_service.comprehensive_analysis(
            text = evaluation_result.whisper_result["text"],
            words = words,
            keyword = keyword
        )

        return Result(
            overall_score=overall_score,
            recognized_text=RecognizedText(
                whisper=evaluation_result.whisper_result["text"],
                wav2vec=evaluation_result.wav2vec_result["text"]
            ),
            word_analysis=word_analysis,
            grammar_check=comprehensive_result["grammar"],
            context_check=comprehensive_result["context"],
            reference_answer=comprehensive_result["reference_answer"],
            word_usage=comprehensive_result["word_usage"],
            feedback=feedback
        )

    except Exception as e:
        print(f"평가 에러: {e}")
        raise HTTPException(status_code=500, detail=f"처리 중 오류: {str(e)}")

@app.post("/shadowing", response_model= ResultShadowing)
async def evaluation_shadowing(
        script: str = Form(...),
        speechAnswer: UploadFile = File(...)
):
    try:
        tmp_file_path_shadow = await save_upload_file(speechAnswer)
        script_phonemes = text_to_word_phonemes(script, speech_service.g2p)
        print("Wav2vec 처리 시작")
        wav2vec_text, wav2vec_phonemes, real_wav2vec_phonemes = await speech_service.process_wav2vec(tmp_file_path_shadow)
        print(f"Wav2vec 결과: {wav2vec_text}")
        print(f"Wav2vec 결과: {wav2vec_phonemes}")



        print("GPT를 이용한 음소 정렬 시작")
        aligned_wav2vec_phonemes = await speech_service.alignment_service.align_phonemes(
            script_phonemes,
            real_wav2vec_phonemes
        )
        word_analysis, overall_score, feedback = speech_service.evaluate_pronunciation(
            script_phonemes,
            aligned_wav2vec_phonemes
        )

        return ResultShadowing(
            overall_score=overall_score,
            recognized_text=RecognizedText(
                whisper=script,
                wav2vec=wav2vec_text
            ),
            word_analysis=word_analysis,
            feedback=feedback
        )

    except Exception as e:
        print(f"평가 에러: {e}")
        raise HTTPException(status_code=500, detail=f"fast-api shadowing 오류:{str(e)}")
    finally:
        # 임시 파일 정리
        if 'tmp_file_path' in locals() and tmp_file_path_shadow and os.path.exists(tmp_file_path_shadow):
            os.unlink(tmp_file_path_shadow)

@app.get("/")
def root():
    return {"service": "발음 평가 API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.get("/transcript")
def get_transcript(video_id: str = Query(..., description="YouTube video ID")):
    try:
        transcript = YouTubeTranscriptApi().fetch(video_id)
        return {"video_id": video_id, "transcript": transcript}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))