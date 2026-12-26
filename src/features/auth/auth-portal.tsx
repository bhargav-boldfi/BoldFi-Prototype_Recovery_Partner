import { AuthSplitShell } from './auth-shell';
import { SignInBody, SignInFooter } from './sign-in';
import { SignUpBody, SignUpFooter, SignUpHeaderRight } from './sign-up';

export function AuthPortal({
  path = '/sign-in',
  onNavigate,
  asideVideoSrc,
}: {
  path?: string;
  onNavigate: (path: string) => void;
  asideVideoSrc?: string;
}) {
  const low = path.toLowerCase();
  const isSignUp =
    low.startsWith('/sign-up') ||
    low.startsWith('/signup') ||
    low.startsWith('/onboarding/recovery-partner/application-status') ||
    low.startsWith('/onboarding/recovery-partner/remediation');

  return (
    <AuthSplitShell
      mode={isSignUp ? 'signup' : 'signin'}
      routeKey={isSignUp ? 'signup-flow' : 'signin-flow'}
      asideImageSrc={asideVideoSrc}
      headerRight={isSignUp ? <SignUpHeaderRight onNavigate={onNavigate} /> : undefined}
      footer={isSignUp ? <SignUpFooter /> : <SignInFooter onNavigate={onNavigate} />}
    >
      {isSignUp ? (
        <SignUpBody path={path} onNavigate={onNavigate} />
      ) : (
        <SignInBody onNavigate={onNavigate} />
      )}
    </AuthSplitShell>
  );
}
