import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import { AuthProvider } from './context/AuthContext'
import { LawyerDataProvider } from './context/LawyerDataContext'
import { JudgeDataProvider } from './context/JudgeDataContext'
import { PoliceDataProvider } from './context/PoliceDataContext'
import { ForensicDataProvider } from './context/ForensicDataContext'
import { AdminDataProvider } from './context/AdminDataContext'
import { CaseFileProvider } from './context/CaseFileContext'
import { SavedProvider } from './context/SavedContext'
import { HireProvider } from './context/HireContext'
import { NotificationsProvider } from './context/NotificationsContext'
import App from './App'
import './index.css'
import AutoTranslate from './i18n/AutoTranslate'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <LawyerDataProvider>
            <JudgeDataProvider>
              <PoliceDataProvider>
               <ForensicDataProvider>
               <AdminDataProvider>
               <CaseFileProvider>
                <SavedProvider>
                  <HireProvider>
                    <NotificationsProvider>
                     <AutoTranslate /> 
                     <App />
                    </NotificationsProvider>
                  </HireProvider>
                </SavedProvider>
               </CaseFileProvider>
               </AdminDataProvider>
               </ForensicDataProvider>
              </PoliceDataProvider>
            </JudgeDataProvider>
          </LawyerDataProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>
)