import re
from typing import List, Tuple
from config import ARPABET_TO_IPA

#ARPABET을 IPA로 변환
def convert_to_ipa(arpabet_list: List[str]) -> List[str]:
    """ARPABET을 IPA로 변환"""
    return [ARPABET_TO_IPA.get(''.join(c for c in symbol if not c.isdigit()), symbol)
            for symbol in arpabet_list]

#텍스트를 단어별 음소로 변환
def text_to_word_phonemes(text: str, g2p_converter) -> List[Tuple[str, List[str]]]:
    words = re.findall(r'\b\w+\b', text.lower())
    word_phonemes = []

    for word in words:
        try:
            arpabet = g2p_converter(word)
            ipa = convert_to_ipa(arpabet)
            ipa = [p for p in ipa if p.strip()]
            word_phonemes.append((word, ipa))
        except Exception as e:
            print(f"G2P 에러: {e}")
            word_phonemes.append((word, []))

    return word_phonemes


def text_to_flat_phonemes(text: str, g2p_converter) -> List[str]:
    words = re.findall(r'\b\w+\b', text.lower())
    all_phonemes = []

    for word in words:
        try:
            arpabet = g2p_converter(word)
            ipa = convert_to_ipa(arpabet)
            ipa = [p for p in ipa if p.strip()]
            all_phonemes.extend(ipa)
        except Exception as e:
            print(f"G2P 에러: {e}")
            continue

    return all_phonemes