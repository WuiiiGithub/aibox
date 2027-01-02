class ServiceError(Exception):
    status_code = 500
    code = "service_error"
    public_message = "The request could not be completed."

    def __init__(self, message: str | None = None):
        super().__init__(message or self.public_message)


class InvalidCredentialsError(ServiceError):
    status_code = 401
    code = "invalid_credentials"
    public_message = "Drive authorization failed."


class ModelInitializationError(ServiceError):
    status_code = 503
    code = "model_unavailable"
    public_message = "The model service is unavailable."


class QdrantConnectionError(ServiceError):
    status_code = 503
    code = "vector_store_unavailable"
    public_message = "The vector database is unavailable."


class ExternalServiceError(ServiceError):
    status_code = 502
    code = "upstream_service_failed"
    public_message = "An upstream service failed."


class DriveConfigurationError(ServiceError):
    status_code = 500
    code = "drive_not_configured"
    public_message = "The Drive integration is not configured."


class InvalidTimezoneError(ServiceError):
    status_code = 400
    code = "invalid_timezone"
    public_message = "The requested timezone is invalid."