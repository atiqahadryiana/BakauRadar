# BakauRadar – Submit Lambda
# API endpoint handler: accepts inspection, starts Step Functions execution

import json
import uuid
import os
import boto3
from datetime import datetime
from decimal import Decimal

ddb = boto3.resource('dynamodb')
sfn = boto3.client('stepfunctions')

TABLE = os.environ.get('TABLE', 'MangroveAssessments')
STEP_FUNCTION_ARN = os.environ.get('STEP_FUNCTION_ARN')


def convert_to_dynamodb_types(obj):
    """Convert floats to Decimals for DynamoDB compatibility"""
    if isinstance(obj, dict):
        return {k: convert_to_dynamodb_types(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [convert_to_dynamodb_types(item) for item in obj]
    elif isinstance(obj, float):
        return Decimal(str(obj))
    else:
        return obj


def handler(event, context):
    """
    POST /assessments handler.
    Accepts inspection input, stores in DynamoDB, starts Step Functions execution.
    Returns assessment_id and status.
    """
    try:
        # Parse input
        body = json.loads(event.get('body', '{}'))
        input_data = body.get('input', {})

        # Generate assessment ID
        assessment_id = str(uuid.uuid4())

        # Convert input data for DynamoDB
        input_data_safe = convert_to_dynamodb_types(input_data)

        # Store in DynamoDB
        table = ddb.Table(TABLE)
        table.put_item(
            Item={
                'assessment_id': assessment_id,
                'tree_id': input_data_safe.get('tree_id'),
                'created_at': datetime.utcnow().isoformat(),
                'status': 'RUNNING',
                'input': input_data_safe,
            }
        )

        # Start Step Functions execution
        # Keep original input for Step Functions (use string serialization)
        execution_input = {
            'assessment_id': assessment_id,
            'input': input_data,
        }

        sfn.start_execution(
            stateMachineArn=STEP_FUNCTION_ARN,
            name=assessment_id,
            input=json.dumps(execution_input, default=str),
        )

        return {
            'statusCode': 202,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            'body': json.dumps({
                'assessment_id': assessment_id,
                'status': 'RUNNING',
            }),
        }

    except Exception as e:
        print(f'Error: {str(e)}')
        return {
            'statusCode': 500,
            'headers': {'Content-Type': 'application/json'},
            'body': json.dumps({'error': str(e)}),
        }
