import { useEffect, useState } from 'react';

interface WordCloudProps {
  keywords: { keyword: string; count: number }[];
  selectedKeyword: string | null;
  onKeywordSelect: (keyword: string) => void;
}

function WordCloud({ keywords, selectedKeyword, onKeywordSelect }: WordCloudProps) {
  const [shuffledKeywords, setShuffledKeywords] = useState<{ keyword: string; count: number; size: number; rotation: number; color: string }[]>([]);

  useEffect(() => {
    if (keywords.length === 0) return;

    // 최대/최소 count 값 찾기
    const maxCount = Math.max(...keywords.map(k => k.count));
    const minCount = Math.min(...keywords.map(k => k.count));

    // 색상 팔레트
    const colors = ['#0066cc', '#4d94ff', '#80b3ff', '#0052a3', '#003d7a', '#1a75ff'];

    // 키워드들을 셔플하고 크기, 회전각도, 색상 할당
    const processed = keywords.map(keyword => {
      // 로그 스케일을 적용한 크기 계산 (12px ~ 48px)
      const logCount = Math.log(keyword.count + 1);
      const maxLogCount = Math.log(maxCount + 1);
      const minLogCount = Math.log(minCount + 1);
      const normalizedCount = (logCount - minLogCount) / (maxLogCount - minLogCount || 1);
      const size = 12 + normalizedCount * 36;

      // 회전 없음
      const rotation = 0;

      // 랜덤 색상
      const color = colors[Math.floor(Math.random() * colors.length)];

      return {
        ...keyword,
        size,
        rotation,
        color
      };
    });

    // 키워드 배열 셔플
    const shuffled = [...processed].sort(() => Math.random() - 0.5);
    setShuffledKeywords(shuffled);
  }, [keywords]);

  if (shuffledKeywords.length === 0) {
    return null;
  }

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      minHeight: '400px'
    }}>
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '4px',
        alignItems: 'baseline',
        justifyContent: 'center',
        maxWidth: '70%',
        lineHeight: 1
      }}>
        {shuffledKeywords.map((keyword, index) => {
          const isSelected = selectedKeyword === keyword.keyword;
          return (
            <span
              key={`${keyword.keyword}-${index}`}
              style={{
                color: isSelected ? '#0066cc' : keyword.color,
                fontSize: `${keyword.size}px`,
                fontWeight: isSelected ? 'bold' : 'normal',
                cursor: 'pointer',
                margin: '4px 6px',
                padding: '6px 8px',
                borderRadius: '4px',
                backgroundColor: isSelected ? 'rgba(0, 102, 204, 0.1)' : 'transparent',
                border: isSelected ? '2px solid #0066cc' : 'none',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: `rotate(${keyword.rotation}deg)`,
                transformOrigin: 'center',
                display: 'inline-block',
                whiteSpace: 'nowrap'
              }}
              onClick={() => onKeywordSelect(keyword.keyword)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = `rotate(${keyword.rotation}deg) scale(1.25)`;
                e.currentTarget.style.zIndex = '10';
                e.currentTarget.style.fontWeight = 'bold';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = `rotate(${keyword.rotation}deg) scale(1)`;
                e.currentTarget.style.zIndex = '1';
                e.currentTarget.style.fontWeight = isSelected ? 'bold' : 'normal';
              }}
            >
              {keyword.keyword}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default WordCloud;