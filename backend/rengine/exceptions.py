class InvalidCredentialsError(Exception):
    """Raised when the provided credentials are invalid."""
    pass

class ModelInitializationError(Exception):
    """Raised when there is an error initializing the model."""
    pass