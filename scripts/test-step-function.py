#!/usr/bin/env python3
"""
Test BakauRadar Step Functions pipeline
"""

import json
import boto3
import sys
import time
from datetime import datetime

# Initialize clients
stepfunctions = boto3.client('stepfunctions', region_name='ap-southeast-5')
dynamodb = boto3.client('dynamodb', region_name='ap-southeast-5')
s3 = boto3.client('s3', region_name='ap-southeast-5')

# Configuration
STATE_MACHINE_ARN = 'arn:aws:states:ap-southeast-5:318095823588:stateMachine:StepFunction-zBjUtrxEy7Dz'
TABLE_NAME = 'MangroveAssessments'
REPORTS_BUCKET = 'bakauradar-reports-318095823588'

# Test input
test_input = {
    "input": {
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
        "inspector_name": None
    }
}

print("=" * 60)
print("BakauRadar Step Functions Test")
print("=" * 60)
print()

# Start execution
execution_name = f"test-MNG-001-{datetime.now().strftime('%Y%m%d-%H%M%S')}"
print(f"Starting execution: {execution_name}")
print(f"Input: {json.dumps(test_input, indent=2)}")
print()

try:
    response = stepfunctions.start_execution(
        stateMachineArn=STATE_MACHINE_ARN,
        name=execution_name,
        input=json.dumps(test_input)
    )
    
    execution_arn = response['executionArn']
    print(f"[OK] Execution started: {execution_arn}")
    print()
    
    # Poll for completion
    print("Polling for completion (timeout: 5 minutes)...")
    max_attempts = 60
    attempt = 0
    
    while attempt < max_attempts:
        time.sleep(5)
        
        status_response = stepfunctions.describe_execution(executionArn=execution_arn)
        status = status_response['status']
        
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Status: {status}")
        
        if status in ['SUCCEEDED', 'FAILED', 'TIMED_OUT', 'ABORTED']:
            print()
            print("=" * 60)
            print(f"Execution completed: {status}")
            print("=" * 60)
            print()
            
            if 'output' in status_response:
                print("EXECUTION OUTPUT:")
                try:
                    output = json.loads(status_response['output'])
                    print(json.dumps(output, indent=2))
                except:
                    print(status_response['output'])
            
            if 'cause' in status_response and status_response['cause']:
                print()
                print("ERROR CAUSE:")
                print(status_response['cause'])
            
            # Get execution history
            print()
            print("EXECUTION HISTORY:")
            history = stepfunctions.get_execution_history(executionArn=execution_arn)
            for event in history['events']:
                event_type = event['type']
                timestamp = event['timestamp']
                
                print(f"[{timestamp}] {event_type}")
                
                if 'stateEnteredEventDetails' in event:
                    print(f"  State: {event['stateEnteredEventDetails']['name']}")
                
                if 'taskFailedEventDetails' in event:
                    print(f"  Error: {event['taskFailedEventDetails'].get('error', 'N/A')}")
                    print(f"  Cause: {event['taskFailedEventDetails'].get('cause', 'N/A')}")
                
                if 'executionFailedEventDetails' in event:
                    print(f"  Error: {event['executionFailedEventDetails'].get('error', 'N/A')}")
                    print(f"  Cause: {event['executionFailedEventDetails'].get('cause', 'N/A')}")
            
            break
        
        attempt += 1
    
    if attempt >= max_attempts:
        print("Polling timed out after 5 minutes")
    
    # Check DynamoDB for assessment
    print()
    print("=" * 60)
    print("CHECKING RESULTS")
    print("=" * 60)
    print()
    
    print("DynamoDB table scan:")
    table_scan = dynamodb.scan(TableName=TABLE_NAME)
    if 'Items' in table_scan and len(table_scan['Items']) > 0:
        print(f"[OK] Found {len(table_scan['Items'])} assessment(s)")
        for item in table_scan['Items']:
            print(f"  - {item['assessment_id']['S']}")
    else:
        print("  (no assessments found)")
    
    # Check S3 for reports
    print()
    print("S3 reports bucket:")
    try:
        objects = s3.list_objects_v2(Bucket=REPORTS_BUCKET)
        if 'Contents' in objects:
            print(f"[OK] Found {len(objects['Contents'])} report(s)")
            for obj in objects['Contents']:
                size_kb = obj['Size'] / 1024
                print(f"  - {obj['Key']} ({size_kb:.2f} KB)")
        else:
            print("  (empty - no reports yet)")
    except Exception as e:
        print(f"  Error listing reports: {e}")

except Exception as e:
    print(f"[ERROR] {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
