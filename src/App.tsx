import React, { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import { LoginPage } from './pages/LoginPage';
import { StudentHomePage } from './pages/student/StudentHomePage';
import { CalibrationPage } from './pages/student/CalibrationPage';
import { WorkbenchPage } from './pages/student/WorkbenchPage';
import { FormulaEditorPage } from './pages/student/FormulaEditorPage';
import { AccessibilitySettingsPage } from './pages/student/AccessibilitySettingsPage';
import { MultimodalInputPage } from './pages/student/MultimodalInputPage';
import { ExamModePage } from './pages/student/ExamModePage';
import {
  AacBoardPage,
  AiAssistantPage,
  LearningSpacePage,
  ProfilePage,
  RecordsPage,
} from './pages/student/LearningAndToolsPages';
import { ResearchOverviewPage } from './pages/research/ResearchOverviewPage';
import { TouchLabPage } from './pages/research/TouchLabPage';
import { ComparisonExperimentPage } from './pages/research/ComparisonExperimentPage';
import {
  InteractionProfilesPage,
  MultimodalFusionPage,
  SemanticEnginePage,
  SpeechModelPage,
} from './pages/research/CoreLabsPages';
import {
  AuditCenterPage,
  DatasetsManagementPage,
  ExperimentsCenterPage,
  ModelManagementPage,
  SystemSettingsPage,
  TeacherManagementPage,
} from './pages/research/ManagementAndExperimentsPages';
import { ChallengeCupDemoCenter } from './pages/ChallengeCupDemoCenter';

export default function App() {
  const { isAuthenticated, route, user, settings, navigate } = useAppStore();

  // Synchronize global accessibility CSS variables & theme classes on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--sw-font-scale', String(settings.fontScale));
    root.style.setProperty('--sw-btn-size', `${settings.keySizePx}px`);
    root.style.setProperty('--sw-btn-gap', `${settings.keyGapPx}px`);
    root.style.setProperty('--sw-line-height', String(settings.lineHeight));

    root.classList.remove('dark', 'high-contrast', 'low-stimulus');
    if (settings.themeMode === 'dark') root.classList.add('dark');
    if (settings.themeMode === 'high-contrast') root.classList.add('high-contrast');
    if (settings.themeMode === 'low-stimulus') root.classList.add('low-stimulus');

    root.classList.toggle('reduce-motion', settings.reduceMotion);
    root.classList.toggle('focus-strong', settings.focusHighlight);
  }, [settings]);

  // Sync browser hashchange events (back/forward or direct hash edit)
  useEffect(() => {
    const onHashChange = () => {
      const next = window.location.hash.replace('#', '');
      if (next && next !== route && next !== 'login') {
        navigate(next as Parameters<typeof navigate>[0]);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [route, navigate]);

  // Enforce student boundary: ordinary students do not enter researcher/admin/demo views
  useEffect(() => {
    if (
      isAuthenticated &&
      user.role === 'student' &&
      (route.startsWith('research-') || route === 'demo-center')
    ) {
      navigate('student-home');
    }
  }, [isAuthenticated, user.role, route, navigate]);

  if (!isAuthenticated || route === 'login') {
    return <LoginPage />;
  }

  switch (route) {
    // Student Portal
    case 'student-home':
      return <StudentHomePage />;
    case 'student-calibration':
      return <CalibrationPage />;
    case 'student-workbench':
      return <WorkbenchPage />;
    case 'student-multimodal':
      return <MultimodalInputPage />;
    case 'student-formula':
      return <FormulaEditorPage />;
    case 'student-learning':
      return <LearningSpacePage />;
    case 'student-assistant':
      return <AiAssistantPage />;
    case 'student-exam':
      return <ExamModePage />;
    case 'student-aac':
      return <AacBoardPage />;
    case 'student-records':
      return <RecordsPage />;
    case 'student-settings':
      return <AccessibilitySettingsPage />;
    case 'student-profile':
      return <ProfilePage />;

    // Research & Management Portal
    case 'research-overview':
      return <ResearchOverviewPage />;
    case 'research-profiles':
      return <InteractionProfilesPage />;
    case 'research-touch-lab':
      return <TouchLabPage />;
    case 'research-multimodal-fusion':
      return <MultimodalFusionPage />;
    case 'research-speech-models':
      return <SpeechModelPage />;
    case 'research-semantic-engine':
      return <SemanticEnginePage />;
    case 'research-experiments':
      return <ExperimentsCenterPage />;
    case 'research-comparison':
      return <ComparisonExperimentPage />;
    case 'research-datasets':
      return <DatasetsManagementPage />;
    case 'research-teacher':
      return <TeacherManagementPage />;
    case 'research-audit':
      return <AuditCenterPage />;
    case 'research-models':
      return <ModelManagementPage />;
    case 'research-system':
      return <SystemSettingsPage />;

    // Challenge Cup Demo Center
    case 'demo-center':
      return <ChallengeCupDemoCenter />;

    default:
      return <StudentHomePage />;
  }
}
