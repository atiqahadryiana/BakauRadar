# BakauRadar – Pytest Configuration

import sys
import os

# Add src to path so tests can import common, validate, rules, etc.
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
