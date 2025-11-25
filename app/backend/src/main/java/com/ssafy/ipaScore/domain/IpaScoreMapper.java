package com.ssafy.ipaScore.domain;

import java.util.Map;

public class IpaScoreMapper {

    public static IpaScore fromAverages(Map<IpaCode, Double> averages) {
        IpaScore score = new IpaScore();

        averages.forEach((code, avg) -> {
            switch (code) {
                case AA -> score.setAaScore(avg);
                case AE -> score.setAeScore(avg);
                case AH -> score.setAhScore(avg);
                case AO -> score.setAoScore(avg);
                case AW -> score.setAwScore(avg);
                case AY -> score.setAyScore(avg);
                case EH -> score.setEhScore(avg);
                case ER -> score.setErScore(avg);
                case EY -> score.setEyScore(avg);
                case IH -> score.setIhScore(avg);
                case IY -> score.setIyScore(avg);
                case OW -> score.setOwScore(avg);
                case OY -> score.setOyScore(avg);
                case UH -> score.setUhScore(avg);
                case UW -> score.setUwScore(avg);
                case B -> score.setBScore(avg);
                case CH -> score.setChScore(avg);
                case D -> score.setDScore(avg);
                case DH -> score.setDhScore(avg);
                case F -> score.setFScore(avg);
                case G -> score.setGScore(avg);
                case HH -> score.setHhScore(avg);
                case JH -> score.setJhScore(avg);
                case K -> score.setKScore(avg);
                case L -> score.setLScore(avg);
                case M -> score.setMScore(avg);
                case N -> score.setNScore(avg);
                case NG -> score.setNgScore(avg);
                case P -> score.setPScore(avg);
                case R -> score.setRScore(avg);
                case S -> score.setSScore(avg);
                case SH -> score.setShScore(avg);
                case T -> score.setTScore(avg);
                case TH -> score.setThScore(avg);
                case V -> score.setVScore(avg);
                case W -> score.setWScore(avg);
                case Y -> score.setYScore(avg);
                case Z -> score.setZScore(avg);
                case ZH -> score.setZhScore(avg);
            }
        });
        return score;
    }
}
