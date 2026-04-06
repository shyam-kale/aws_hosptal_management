from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt
from config.settings import settings

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        # Allow dev token for local development
        if token == "dev-token":
            return {"sub": "dev-user", "email": "dev@hospital.com", "role": "admin"}
        # Decode Cognito JWT
        payload = jwt.decode(token, options={"verify_signature": False})
        return {
            "sub": payload.get("sub"),
            "email": payload.get("email"),
            "role": payload.get("custom:role", "doctor")
        }
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

def require_roles(*roles):
    def checker(user: dict = Depends(get_current_user)):
        if user["role"] not in roles:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
        return user
    return checker
