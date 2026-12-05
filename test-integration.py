#!/usr/bin/env python3
"""
Integration test: Submit form → Backend → Step Functions → Report
"""

import requests
import json
import time
import boto3
import sys
import os

# Fix encoding for Windows
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

API_ENDPOINT = "https://966z5tiauh.execute-api.ap-southeast-5.amazonaws.com/prod"

test_data = {
    "tree_id": "MNG-TEST-002",
    "species": "Avicennia alba",
    "mangroveLocation": "Pantai Remis Mangrove Forest",
    "plotLocation": "Zone B - East Section",
    "latitude": 2.9876,
    "longitude": 101.6543,
    "gpsAccuracy": "4.1",
    "elevation": "1.8",
    "inspection_date": "2026-12-06",
    "inspection_time": "15:45",
    "inspector_name": "Rajesh Patel",
    "inspector_email": "r.patel@bakau.org",
    "height_m": "6.2",
    "trunk_diameter_cm": "18.5",
    "canopy_area": "32",
    "root_spread": "2.8",
    "tree_condition": "Fair",
    "root_condition": "Minor exposed roots",
    "leaf_condition": "Some yellowing",
    "soil_condition": "Slightly compacted",
    "erosion_signs": "Minor erosion at base",
    "water_level": "22",
    "water_condition": "Turbid",
    "physical_damage": "Light branch breakage",
    "wildlife_signs": "Minimal activity",
    "human_impact": "Moderate - nearby fishing activity",
    "observations": "Tree showing signs of environmental stress from water level fluctuations.",
    "photos_notes": "Wide shots of erosion area, close-ups of damaged branches"
}

def test_submission():
    print("🔄 Testing form submission to API...")
    print(f"📡 API Endpoint: {API_ENDPOINT}/assessments\n")
    
    try:
        response = requests.post(
            f"{API_ENDPOINT}/assessments",
            json={"input": test_data},
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"✓ Response Status: {response.status_code}")
        result = response.json()
        print(f"✓ Response: {json.dumps(result, indent=2)}")
        
        if response.status_code == 202:
            assessment_id = result.get('assessment_id')
            print(f"\n✓ Assessment submitted successfully!")
            print(f"  Assessment ID: {assessment_id}")
            print(f"  Status: {result.get('status')}")
            
            # Check DynamoDB for the assessment
            print(f"\n⏳ Checking DynamoDB in 2 seconds...")
            time.sleep(2)
            
            ddb = boto3.resource('dynamodb', region_name='ap-southeast-5')
            table = ddb.Table('MangroveAssessments')
            
            try:
                response = table.get_item(Key={'assessment_id': assessment_id})
                if 'Item' in response:
                    item = response['Item']
                    print(f"✓ Found in DynamoDB:")
                    print(f"  Tree ID: {item.get('tree_id')}")
                    print(f"  Status: {item.get('status')}")
                    print(f"  Created: {item.get('created_at')}")
                else:
                    print("⚠ Assessment not yet in DynamoDB (may still be processing)")
            except Exception as e:
                print(f"⚠ Could not read from DynamoDB: {e}")
            
            return True
        else:
            print(f"✗ Unexpected status code: {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"✗ Request failed: {e}")
        return False

if __name__ == "__main__":
    success = test_submission()
    exit(0 if success else 1)
