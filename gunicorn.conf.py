import os

bind = f"0.0.0.0:{os.getenv('PORT', '3001')}"
workers = 2
