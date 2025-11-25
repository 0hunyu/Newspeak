FROM bitnami/spark:3.4.1

RUN pip install --no-cache-dir nltk gensim && \
    mkdir -p /opt/nltk_data && chmod -R a+rX /opt/nltk_data && \
    python - <<'PY'
import nltk, os
d = "/opt/nltk_data"
os.makedirs(d, exist_ok=True)
for p in ("punkt", "punkt_tab", "stopwords", "wordnet", "omw-1.4"):
    nltk.download(p, download_dir=d)
print("[NLTK] preloaded to", d)
PY

ENV NLTK_DATA=/opt/nltk_data
