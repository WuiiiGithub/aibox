from fastapi import APIRouter
from fastapi.responses import RedirectResponse
from fastapi.exceptions import HTTPException
from rengine import loaders, exceptions

router = APIRouter(prefix="/drive")

@router.post(path="/auth/login")
async def login():
    handler = loaders.DriveHandler(cred_path="./credentials.json")
    auth_url, _ = handler.get_login_url()
    return RedirectResponse(
        url=auth_url,
        status_code=307
    )

@router.get("/auth/callback")
async def callback(code: str, state: str):
    handler = loaders.DriveHandler(cred_path="./credentials.json")
    tokens = handler.grant_token(code=code, state=state)
    try:
        files = handler.load()
    except exceptions.InvalidCredentialsError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    return {"tokens": tokens, "files": files}