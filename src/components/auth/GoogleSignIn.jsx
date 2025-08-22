import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '@/hooks/useAuth';

export const GoogleSignInButton = () => {
  const { login } = useAuth();

  const handleSuccess = (credentialResponse) => {
    if (credentialResponse.credential) {
      login(credentialResponse.credential);
    }
  };

  const handleError = () => {
    console.error('Google Sign-In failed');
  };

  return (
    <GoogleLogin
      onSuccess={handleSuccess}
      onError={handleError}
      theme="filled_blue"
      shape="rectangular"
      size="large"
      text="signin_with"
      locale="en"
      useOneTap={false}
    />
  );
};