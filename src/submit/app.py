# BakauRadar – Submit Lambda
# API endpoint handler: accepts inspection, starts Step Functions execution

import json
import uuid
import os
import boto3
from datetime import datetime

ddb = boto3.resource('dynamodb')
sfn = boto3.client('stepfunctions')

TABLE = os.environ.get('TABLE', 'MangroveAssessments')
STEP_FUNCTION_ARN = os.environ.get('STEP_FUNCTION_ARN')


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

        # Store in DynamoDB
        table = ddb.Table(TABLE)
        table.put_item(
            Item={
                'assessment_id': assessment_id,
                'tree_id': input_data.get('tree_id'),
                'created_at': datetime.utcnow().isoformat(),
                'status': 'RUNNING',
                'input': input_data,
            }
        )

        # Start Step Functions execution
        execution_input = {
            'assessment_id': assessment_id,
            'input': input_data,
        }

        sfn.start_execution(
            stateMachineArn=STEP_FUNCTION_ARN,
            name=assessment_id,
            input=json.dumps(execution_input),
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
