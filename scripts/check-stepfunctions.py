#!/usr/bin/env python3
"""
Check Step Functions execution status
"""

import boto3
import sys
import json

if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

sfn = boto3.client('stepfunctions', region_name='ap-southeast-5')

# Latest execution we just created
assessment_id = "d58c1327-159e-48e1-9f25-ebeaa22555be"

try:
    # Describe execution
    response = sfn.describe_execution(
        executionArn=f"arn:aws:states:ap-southeast-5:318095823588:execution:StepFunction-zBjUtrxEy7Dz:{assessment_id}"
    )
    
    print(f"Execution Status: {response['status']}")
    print(f"Started: {response['startDate']}")
    if 'stopDate' in response:
        print(f"Stopped: {response['stopDate']}")
    print(f"\nFull response:")
    print(json.dumps(response, indent=2, default=str))
    
except Exception as e:
    print(f"Error: {e}")
