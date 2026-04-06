import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails
} from 'amazon-cognito-identity-js';

// Lazy init — only creates pool when Cognito env vars are set
const getUserPool = () => {
  const UserPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID;
  const ClientId = import.meta.env.VITE_COGNITO_CLIENT_ID;
  if (!UserPoolId || !ClientId) return null;
  return new CognitoUserPool({ UserPoolId, ClientId });
};

// Login with Cognito — returns { token, email, name, role }
export const login = (email, password) => {
  return new Promise((resolve, reject) => {
    const userPool = getUserPool();
    if (!userPool) return reject(new Error('Cognito not configured'));
    const authDetails = new AuthenticationDetails({ Username: email, Password: password });
    const cognitoUser = new CognitoUser({ Username: email, Pool: userPool });

    cognitoUser.authenticateUser(authDetails, {
      onSuccess: (result) => {
        const token = result.getIdToken().getJwtToken();
        const payload = result.getIdToken().decodePayload();
        resolve({
          token,
          email: payload.email,
          name: payload.email.split('@')[0],
          role: payload['custom:role'] || 'doctor'
        });
      },
      newPasswordRequired: (_data, _required) => {
        const err = new Error('NEW_PASSWORD_REQUIRED');
        err.cognitoUser = cognitoUser;
        reject(err);
      },
      onFailure: (err) => reject(err)
    });
  });
};

export const logout = () => {
  const userPool = getUserPool();
  if (userPool) {
    const user = userPool.getCurrentUser();
    if (user) user.signOut();
  }
  localStorage.removeItem('hospital_user');
};
