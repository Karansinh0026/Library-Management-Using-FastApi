from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker,declarative_base

SQL_ALCHEMY_URL = "postgresql://postgres:Karan%40123@localhost:5432/Library Management"

engine = create_engine(SQL_ALCHEMY_URL)

try:
    localSession = sessionmaker(bind=engine)
except:
    print("error At connection")

