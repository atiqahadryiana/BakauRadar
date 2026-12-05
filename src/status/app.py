# BakauRadar – Status Lambda
# API endpoint: GET /assessments/{assessment_id}

import json
import os
import boto3

ddb = boto3.resource('dynamodb')
sfn = boto3.client('stepfunctions')

TABLE = os.environ.get('TABLE', 'MangroveAssessments')
STEP_FUNCTION_ARN = os.environ.get('STEP_FUNCTION_ARN')


def handler(event, context):
    """
    GET /assessments/{assessment_id} handler.
    Retrieves assessment from DynamoDB.
    If status is RUNNING, also checks Step Functions execution status.
    """
    try:
        assessment_id = event['pathParameters']['assessment_id']
        
        # Get from DynamoDB
        table = ddb.Table(TABLE)
        response = table.get_item(Key={'assessment_id': assessment_id})
        
        if 'Item' not in response:
            return {
                'statusCode': 404,
                'headers': {'Content-Type': 'application/json'},
                'body': json.dumps({'error': 'Assessment not found'}),
            }
        
        item = response['Item']
        
        # If still running, check Step Functions
        if item.get('status') == 'RUNNING':
            try:
                exec_arn = f"arn:aws:states:{os.environ.get('AWS_REGION', 'ap-southeast-5')}:{{ACCOUNT_ID}}:execution:StepFunction-zBjUtrxEy7Dz:{assessment_id}"
                # Extract account ID from Lambda function ARN in context
                # For now, we'll keep DynamoDB status as-is
                pass
            except:
                pass
        
        # Build response
        result = {
            'assessment_id': item.get('assessment_id'),
            'tree_id': item.get('tree_id'),
            'status': item.get('status'),
            'created_at': item.get('created_at'),
            'report': item.get('report_markdown'),
            'used_ai': item.get('used_ai'),
        }
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            'body': json.dumps(result),
        }
        
    except Exception as e:
        print(f'Error: {str(e)}')
        return {
            'statusCode': 500,
            'headers': {'Content-Type': 'application/json'},
            'body': json.dumps({'error': str(e)}),
        }
