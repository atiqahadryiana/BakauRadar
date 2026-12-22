# BakauRadar – Pytest Configuration

import sys
import os

# Add backend/lambdas to path so tests can import shared, validate, rules, etc.
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend", "lambdas"))

