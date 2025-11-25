import time
from gensim.models import Word2Vec

def train_word2vec_from_txt(file_path, vector_size=384, window=8, min_count=3, sg=1,
                            negative=10, sample=1e-5, epochs=12, workers=2):
    """
    Word2Vec 모델을 파일에서 sentences 읽어와 학습하는 함수
    파일은 한 줄 = 한 문장, 공백으로 구분된 토큰들

    사용 예시
    model, wv, t = train_word2vec_from_txt("sentences.txt")
    """
    sentences = []
    with open(file_path, "r", encoding="utf-8") as f:
        for line in f:
            toks = line.strip().split()
            if toks:
                sentences.append(toks)
    print(f"파일 로드 완료: {file_path}, 문장 수={len(sentences)}")

    # 학습 시작
    start = time.time()
    model = Word2Vec(
        sentences=sentences,
        vector_size=vector_size,
        window=window,
        min_count=min_count,
        sg=sg,
        negative=negative,
        sample=sample,
        epochs=epochs,
        workers=workers
    )
    train_time = time.time() - start

    print("vocab size:", len(model.wv))
    print("execution time:", f"{train_time:.2f} 초")

    return model, model.wv, train_time
