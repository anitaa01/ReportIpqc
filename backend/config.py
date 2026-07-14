import os

class Config:
    SQLALCHEMY_DATABASE_URI = (
        "mysql+pymysql://root:@localhost:3306/ipqc_db"
    )

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    JWT_SECRET_KEY = os.environ.get(
        "JWT_SECRET_KEY", "dev-secret-change-in-production-please-32bytes-min"
    )
    JWT_EXP_HOURS = 12