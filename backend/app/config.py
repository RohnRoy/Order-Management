from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # sqlite for local dev, no docker/postgres needed - set DATABASE_URL in .env to point at postgres for staging/prod
    DATABASE_URL: str = "sqlite+aiosqlite:///./orders.db"
    JWT_SECRET: str = "change-me-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRY_MINUTES: int = 30
    EXCHANGE_RATE_API_URL: str = "https://open.er-api.com/v6/latest/INR"

    # set this to the deployed frontend URL (e.g. Vercel) in production, leave unset for local dev
    FRONTEND_URL: str | None = None

    # single hardcoded admin for now, swap for a users table if we ever need more than one login
    # default hash below is for "admin123" - only fine because it's a local dev default, override in .env for anything real
    ADMIN_USERNAME: str = "admin"
    ADMIN_PASSWORD_HASH: str = "$2b$12$WADAmJZgTfiPMdrnmMLFhu6itkjWtD8qpfBQLZICBrAb/TyyFlERO"

    class Config:
        env_file = ".env"

settings = Settings()