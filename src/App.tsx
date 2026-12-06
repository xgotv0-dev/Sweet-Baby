import React from 'react';
import { AppShell } from './components/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { AppointmentFormScreen } from './screens/AppointmentFormScreen';
import { AuthScreen } from './screens/AuthScreen';
import { BudgetScreen } from './screens/BudgetScreen';
import { CareScreen } from './screens/CareScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MedicalScreen } from './screens/MedicalScreen';
import { MemoriesScreen } from './screens/MemoriesScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { OcrScannerScreen } from './screens/OcrScannerScreen';
import { PdfPreviewScreen } from './screens/PdfPreviewScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { TransactionFormScreen } from './screens/TransactionFormScreen';

const ScreenRouter: React.FC = () => {
  const { activeScreen } = useApp();

  switch (activeScreen) {
    case 'home':
      return <HomeScreen />;
    case 'care':
      return <CareScreen />;
    case 'medical':
      return <MedicalScreen />;
    case 'budget':
      return <BudgetScreen />;
    case 'memories':
      return <MemoriesScreen />;
    case 'notifications':
      return <NotificationsScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'ocr':
      return <OcrScannerScreen />;
    case 'appointment-form':
      return <AppointmentFormScreen />;
    case 'pdf-preview':
      return <PdfPreviewScreen />;
    case 'transaction-form':
      return <TransactionFormScreen />;
    case 'auth':
      return <AuthScreen />;
    default:
      return <HomeScreen />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <AppShell>
        <ScreenRouter />
      </AppShell>
    </AppProvider>
  );
}
