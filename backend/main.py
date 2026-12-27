from fastapi import FastAPI
from routes import *

app = FastAPI(
    title="AI Box",
    description="A simple api for RAG systems",
    middleware=[],
    version="0.1.0",
    docs_url="/docs/gui",
    redoc_url="/docs/api-reference",
    openapi_url = "/docs/openapi.json"
)

@app.get(
    path="/ping",
    summary="Basic Info",
    description="Returns a simple pong message to indicate that the API is alive and responsive.",
    tags=["System"]
)
async def ping():
    return {
        "title": app.title,
        "description": app.description,
        "version": app.version,
        "msg": "Pong!",
        "status": "ok",
    }

@app.get(
    path="/docs",
    summary="Doc Routes",
    description="Returns the urls for the swagger, redoc and openapi documentation. In other words, this endpoint provides details on where to access api reference page, gui for api testing, and the openapi specification.",
    tags=["System"]
)
async def docs():
    return {
        "swagger": "/docs/gui",
        "redoc": "/docs/api-reference",
        "openapi": "/docs/openapi.json"
    }

app.include_router(drive.router)