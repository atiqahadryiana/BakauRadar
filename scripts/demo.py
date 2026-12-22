#!/usr/bin/env python3
"""
BakauRadar – Local Demo Script

This script demonstrates the full inspection pipeline without AWS or Bedrock.
Run from the project root:

    python demo.py

Output: A Markdown report to stdout and a local file.
"""

import sys
import os
import json
from datetime import date

# Add backend/lambdas to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend", "lambdas"))

from validate.app import handler as validate_handler
from rules.app import handler as rules_handler
from postcheck.app import handler as postcheck_handler
from render.app import handler as render_handler


def main():
    # Example inspection: MNG-001
    input_data = {
        "tree_id": "MNG-001",
        "species": "Rhizophora apiculata",
        "height_m": None,
        "trunk_diameter_cm": None,
        "tree_condition": "Fair",
        "root_condition": "Partially exposed roots",
        "leaf_condition": "Healthy",
        "soil_condition": None,
        "erosion_signs": "Visible erosion near the tree",
        "water_condition": None,
        "physical_damage": None,
        "observations": None,
        "inspection_date": None,
        "inspector_name": None,
    }

    print("=" * 70)
    print("BakauRadar – Mangrove Inspection Pipeline Demo")
    print("=" * 70)
    print()

    # Initialize event
    event = {"input": input_data, "assessment_id": "demo-001"}

    # Step 1: Validate
    print("[1/5] Validating input...")
    event = validate_handler(event, None)
    print(f"      Completeness: {event['validation']['completeness']}")
    if event['validation']['errors']:
        print(f"      Errors: {event['validation']['errors']}")
    print()

    # Step 2: Rule Engine
    print("[2/5] Computing condition and risk...")
    event = rules_handler(event, None)
    cond = event["analysis"]["condition"]
    risk = event["analysis"]["risk"]
    print(f"      Condition: {cond['level']}")
    if cond.get("raised_by_evidence"):
        print(f"        (evidence raised from {cond['inspector_level']})")
    print(f"      Risk: {risk['level']} (points: {risk['points']})")
    print(f"      Priority: {risk['priority']}")
    print()

    # Step 3: Narrate (skipped in demo – no Bedrock)
    print("[3/5] Narrate: Skipped (no Bedrock in local demo)")
    event["narrative_ok"] = False
    event["narrative"] = None
    print()

    # Step 4: Post-check (skipped – no narrative)
    print("[4/5] Post-check: Skipped (no narrative to verify)")
    event["postcheck"] = {"passed": False, "reasons": ["no narrative"]}
    print()

    # Step 5: Render
    print("[5/5] Rendering report...")
    result = render_handler(event, None)
    print(f"      Status: {result['status']}")
    print(f"      Used AI: {result['used_ai']}")
    print()

    # Output
    print("=" * 70)
    print("REPORT")
    print("=" * 70)
    print()
    print(result["report_markdown"])
    print()

    # Save to file
    report_file = f"demo_report_{date.today().isoformat()}.md"
    with open(report_file, "w", encoding="utf-8") as f:
        f.write(result["report_markdown"])
    print()
    print(f"Report saved to: {report_file}")


if __name__ == "__main__":
    main()
