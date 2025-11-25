import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Pages
import HomePage from '@/components/pages/HomePage';
import IntroPage from '@/components/pages/IntroPage';
import LearningPage from '@/components/pages/LearningPage';
import LoginPage from '@/components/pages/LoginPage';
import DashboardPage from '@/components/pages/DashboardPage';
import WordbookPage from '@/components/pages/WordbookPage/WordbookPage';

// Common Components
import PrivateRoute from '@/components/common/PrivateRoute';
import { YouTubeLearningPage } from '@/components/pages/YouTubeLearningPage';
import { NewsShadowingPage } from '@/components/pages/NewsShadowingPage';

// Learning Steps
import CategorySelect from '@/components/organisms/CategorySelect';
import WordSelect from '@/components/organisms/WordSelect';
import DifficultySettings from '@/components/organisms/DifficultySettings';
import SentenceCreation from '@/components/organisms/SentenceCreation';
import GradingResult from '@/components/organisms/GradingResult';

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/intro" element={<IntroPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/learning" element={
          <PrivateRoute>
            <LearningPage />
          </PrivateRoute>
        }>
          <Route index element={<Navigate to="category" replace />} />
          <Route path="category" element={<CategorySelect />} />
          <Route path="category/:categoryId/keyword" element={<WordSelect />} />
          <Route path="category/:categoryId/keyword/:keywordId/difficulty" element={<DifficultySettings />} />
          <Route path="category/:categoryId/keyword/:keywordId/difficulty/:difficultyLevel/sentence" element={<SentenceCreation />} />
          <Route path="category/:categoryId/keyword/:keywordId/difficulty/:difficultyLevel/result" element={<GradingResult />} />
        </Route>
        <Route path="/youtube" element={<YouTubeLearningPage />} />
        <Route path="/news" element={<NewsShadowingPage />} />
        <Route path="/dashboard" element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        } />
        <Route path="/wordbook" element={
          <PrivateRoute>
            <WordbookPage />
          </PrivateRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;