import { useState } from 'react';

import { useAuth } from '@/hooks';
import { SubscriptionScreen } from '@/screens/subscription';

import { LoginScreen } from './login-screen';
import { SignUpStep1Screen } from './signup-step1-screen';
import { SignUpStep2Screen } from './signup-step2-screen';

type AuthScreen = 'login' | 'signup-step1' | 'signup-step2' | 'subscription';

export function AuthFlow() {
  const { login, signup } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<AuthScreen>('login');
  const [profileData, setProfileData] = useState<{
    fullName: string;
    dob: string;
    location: string;
  } | null>(null);
  const [signupData, setSignupData] = useState<{
    email: string;
    phone: string;
    password: string;
  } | null>(null);

  switch (currentScreen) {
    case 'login':
      return (
        <LoginScreen
          onLogin={async (email, password) => {
            await login({ email, password });
          }}
          onNavigateToSignUp={() => setCurrentScreen('signup-step1')}
        />
      );

    case 'signup-step1':
      return (
        <SignUpStep1Screen
          onNext={(data) => {
            setProfileData(data);
            setCurrentScreen('signup-step2');
          }}
          onBack={() => setCurrentScreen('login')}
        />
      );

    case 'signup-step2':
      return (
        <SignUpStep2Screen
          onCreateAccount={async (email, phone, password) => {
            // Store signup data and show subscription first
            setSignupData({ email, phone, password });
            setCurrentScreen('subscription');
          }}
          onBack={() => setCurrentScreen('signup-step1')}
        />
      );

    case 'subscription':
      return (
        <SubscriptionScreen
          onContinue={async () => {
            // Now actually create the account and log in
            if (signupData && profileData) {
              await signup({
                name: profileData.fullName,
                dob: profileData.dob,
                location: profileData.location,
                email: signupData.email,
                phone: signupData.phone,
                password: signupData.password,
              });
            }
          }}
        />
      );
  }
}
