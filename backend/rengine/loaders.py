import io

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from google.auth.exceptions import GoogleAuthError

from typing import cast, Any
from pydantic import (
    BaseModel,
    Field,
    PrivateAttr
)
from . import exceptions

class DriveHandler(BaseModel):
    cred_path: str
    scopes: list[str] = Field(
        default_factory = lambda: [
            "https://www.googleapis.com/auth/drive.metadata.readonly"
        ]
    )
    redirect_uri: str = "http://localhost:8000/drive/auth/callback"

    _creds: Credentials | None = PrivateAttr(default=None)
    _drive: Any = PrivateAttr(default=None)

    def _build_flow(self, state: str | None = None) -> Flow: 
        return Flow.from_client_secrets_file(
            client_secrets_file=self.cred_path,
            scopes=self.scopes,
            redirect_uri=self.redirect_uri,
            state=state
        )
    
    def get_login_url(self) -> tuple[str, str]:
        flow = self._build_flow()
        return flow.authorization_url(
            access_type="offline",
            include_granted_scopes="true",
            prompt="consent",  
        )

    def grant_token(self, code: str, state: str) -> dict[str, str | None]:
        flow = self._build_flow(state=state)
        flow.fetch_token(code=code)
        self._creds = cast(Credentials, flow.credentials)
        return {
            "access_token": self._creds.token,
            "refresh_token": self._creds.refresh_token
        }
    
    def load(self):  
        if not self._creds:
            raise exceptions.InvalidCredentialsError("The credentials of drive are invalid.")

        if self._creds.expired and self._creds.refresh_token:
            try:
                self._creds.refresh(Request())
            except (HttpError, GoogleAuthError) as exc:
                raise exceptions.InvalidCredentialsError("The credentials of drive are invalid.") from exc

        if not self._creds or not self._creds.token:
            raise exceptions.InvalidCredentialsError("The credentials of drive are invalid.")
        
        self._drive = build(
            serviceName='drive',
            version='v3',
            cache_discovery=False,
            credentials=self._creds
        )
        try:
            return self._drive.files().list(
                pageSize=10,
                fields="nextPageToken, files(id, name)"
            ).execute()
        except (HttpError, GoogleAuthError) as exc:
            raise exceptions.InvalidCredentialsError("The credentials of drive are invalid.") from exc
