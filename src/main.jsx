import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import { AuthProvider } from './context/AuthContext'
import { LawyerDataProvider } from './context/LawyerDataContext'
import { JudgeDataProvider } from './context/JudgeDataContext'
import { SavedProvider } from './context/SavedContext'
import { HireProvider } from './context/HireContext'
import { NotificationsProvider } from './context/NotificationsContext'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <LawyerDataProvider>
            <JudgeDataProvider>
              <SavedProvider>
                <HireProvider>
                  <NotificationsProvider>
                    <App />
                  </NotificationsProvider>
                </HireProvider>
              </SavedProvider>
            </JudgeDataProvider>
          </LawyerDataProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>
)