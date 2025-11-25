export interface Category {
  name: string;
  logo: string;
  color: string;
  keywords: string[];
}

export interface WordTransform {
  korean: string;
  english: string;
  x: number;
  y: number;
}

export interface LearningStep {
  step: string;
  title: string;
  description: string;
  icon: string;
  position: {
    x: number;
    y: number;
  };
}

export interface NewsArticle {
  title: string;
  keywords: string[];
  position: {
    x: number;
    y: number;
    rotate: number;
  };
}

export const categories: Category[] = [
  { name: "BBC", logo: "/images/category-logos/bbc-logo.png", color: "#3B82F6", keywords: ["AI", "Innovation", "Tech"] },
  { name: "CNN", logo: "/images/category-logos/cnn-logo.png", color: "#10B981", keywords: ["World", "Politics", "Society"] },
  { name: "Washington Post", logo: "/images/category-logos/washington-post-logo.png", color: "#F59E0B", keywords: ["Business", "Finance", "Market"] },
  { name: "New York Post", logo: "/images/category-logos/newyork-post-logo.png", color: "#8B5CF6", keywords: ["Research", "Discovery", "Health"] },
  { name: "The Guardian", logo: "/images/category-logos/theguardian-logo.png", color: "#EF4444", keywords: ["Games", "Athletes", "Competition"] },
  { name: "Naver", logo: "/images/category-logos/naver-logo.png", color: "#EC4899", keywords: ["Art", "Entertainment", "Lifestyle"] }
];

export const wordTransforms: WordTransform[] = [
  { korean: "인공지능", english: "AI", x: -300, y: -150 },
  { korean: "기후변화", english: "Climate", x: 280, y: -120 },
  { korean: "경제", english: "Economy", x: -250, y: 180 },
  { korean: "기술", english: "Tech", x: 320, y: 150 },
  { korean: "글로벌", english: "Global", x: -280, y: 50 },
];

export const learningSteps: LearningStep[] = [
  {
    step: "01",
    title: "AI 맞춤형 질문",
    description: "선택한 키워드를 바탕으로\nAI가 개인화된 질문을 생성합니다",
    icon: "🤖",
    position: { x: -280, y: -100 }
  },
  {
    step: "02",
    title: "자유로운 프리토킹",
    description: "자신만의 언어로\n자유롭게 의견을 표현해보세요",
    icon: "💬",
    position: { x: 280, y: -80 }
  },
  {
    step: "03",
    title: "실력 피드백",
    description: "AI가 발음, 유창성, 표현력을\n종합적으로 분석하고 평가합니다",
    icon: "📊",
    position: { x: -300, y: 120 }
  },
  {
    step: "04",
    title: "학습 성과 확인",
    description: "대화 내용과 평가 결과를\n개인 학습 레포트로 확인하세요",
    icon: "📈",
    position: { x: 280, y: 140 }
  }
];

export const newsArticles: NewsArticle[] = [
  {
    title: "AI technology breakthrough reshapes automation industry",
    keywords: ["AI", "automation"],
    position: { x: -350, y: -180, rotate: -5 }
  },
  {
    title: "Climate summit reaches historic agreement on emissions",
    keywords: ["Climate", "emissions"],
    position: { x: 300, y: -150, rotate: 8 }
  },
  {
    title: "Global economy shows resilience amid challenges",
    keywords: ["Economy", "Global"],
    position: { x: -300, y: 120, rotate: -3 }
  },
  {
    title: "Tech giants invest heavily in quantum computing research",
    keywords: ["Tech", "quantum"],
    position: { x: 280, y: 180, rotate: 6 }
  }
];