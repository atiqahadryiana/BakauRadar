# BakauRadar – Status Lambda
# API endpoint: GET /assessments/{assessment_id}

import json
import os
import boto3

_ddb = None
_sfn = None

TABLE = os.environ.get('TABLE', 'MangroveAssessments')
STEP_FUNCTION_ARN = os.environ.get('STEP_FUNCTION_ARN')

CORS_HEADERS = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
}


def _get_region():
    return os.environ.get('AWS_REGION') or os.environ.get('AWS_DEFAULT_REGION') or 'ap-southeast-5'


def _get_ddb():
    global _ddb
    if _ddb is None:
        _ddb = boto3.resource('dynamodb', region_name=_get_region())
    return _ddb


def handler(event, context):
    """
    GET /assessments/{assessment_id} handler.
    Retrieves assessment from DynamoDB.
    """
    try:
        path_params = event.get('pathParameters') or {}
        assessment_id = path_params.get('assessment_id')
        if not assessment_id:
            return {
                'statusCode': 400,
                'headers': CORS_HEADERS,
                'body': json.dumps({'error': 'assessment_id is required'}),
            }

        # Get from DynamoDB
        table = _get_ddb().Table(TABLE)
        response = table.get_item(Key={'assessment_id': assessment_id})

        if 'Item' not in response:
            return {
                'statusCode': 404,
                'headers': CORS_HEADERS,
                'body': json.dumps({'error': 'Assessment not found'}),
            }

        item = response['Item']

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
            'headers': CORS_HEADERS,
            'body': json.dumps(result, default=str),
        }

    except Exception as e:
        print(f'Error: {str(e)}')
        return {
            'statusCode': 500,
            'headers': CORS_HEADERS,
            'body': json.dumps({'error': str(e)}),
        }
