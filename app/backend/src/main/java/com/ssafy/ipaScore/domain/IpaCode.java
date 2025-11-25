package com.ssafy.ipaScore.domain;

import lombok.Getter;

import java.util.Optional;

@Getter
public enum IpaCode {
    // Vowels
    AA("ɑ", Kind.VOWEL), AE("æ", Kind.VOWEL), AH("ə", Kind.VOWEL),
    AO("ɔ", Kind.VOWEL), AW("aʊ", Kind.VOWEL), AY("aɪ", Kind.VOWEL),
    EH("ɛ", Kind.VOWEL), ER("ɚ", Kind.VOWEL), EY("eɪ", Kind.VOWEL),
    IH("ɪ", Kind.VOWEL), IY("i", Kind.VOWEL),  OW("oʊ", Kind.VOWEL),
    OY("ɔɪ", Kind.VOWEL), UH("ʊ", Kind.VOWEL), UW("u", Kind.VOWEL),

    // Consonants
    B("b", Kind.CONSONANT),   CH("tʃ", Kind.CONSONANT), D("d", Kind.CONSONANT),
    DH("ð", Kind.CONSONANT),  F("f", Kind.CONSONANT),   G("g", Kind.CONSONANT),
    HH("h", Kind.CONSONANT),  JH("dʒ", Kind.CONSONANT), K("k", Kind.CONSONANT),
    L("l", Kind.CONSONANT),   M("m", Kind.CONSONANT),   N("n", Kind.CONSONANT),
    NG("ŋ", Kind.CONSONANT),  P("p", Kind.CONSONANT),   R("r", Kind.CONSONANT),
    S("s", Kind.CONSONANT),   SH("ʃ", Kind.CONSONANT),  T("t", Kind.CONSONANT),
    TH("θ", Kind.CONSONANT),  V("v", Kind.CONSONANT),   W("w", Kind.CONSONANT),
    Y("j", Kind.CONSONANT),   Z("z", Kind.CONSONANT),   ZH("ʒ", Kind.CONSONANT);

    public enum Kind { VOWEL, CONSONANT }

    private final String ipa;
    private final Kind kind;


    IpaCode(String ipa, Kind kind) {
        this.ipa = ipa;
        this.kind = kind;
    }

    /**
     * IPA 문자열로 Enum 찾기
     */
    public static Optional<IpaCode> safeFromIpa(String ipa) {
        for (IpaCode code : values()) {
            if (code.ipa.equals(ipa)) {
                return Optional.of(code);
            }
        }
        return Optional.empty();
    }
}
