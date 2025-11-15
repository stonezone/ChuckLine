/**
 * AWS Secrets Manager MCP Bridge
 * This bridge allows MCP servers to retrieve secrets from AWS Secrets Manager
 */

const AWS = require('aws-sdk');
const express = require('express');
const bodyParser = require('body-parser');

// Configure AWS SDK
AWS.config.update({
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
});

const secretsManager = new AWS.SecretsManager();
const app = express();
app.use(bodyParser.json());

// MCP Tool: Get Secret
async function getSecret(secretName) {
    try {
        const data = await secretsManager.getSecretValue({ SecretId: secretName }).promise();

        if ('SecretString' in data) {
            return JSON.parse(data.SecretString);
        } else {
            // Handle binary secret
            const buff = Buffer.from(data.SecretBinary, 'base64');
            return buff.toString('ascii');
        }
    } catch (error) {
        console.error(`Error retrieving secret ${secretName}:`, error);
        throw error;
    }
}

// MCP Tool: List Secrets
async function listSecrets() {
    try {
        const data = await secretsManager.listSecrets().promise();
        return data.SecretList.map(secret => ({
            name: secret.Name,
            arn: secret.ARN,
            description: secret.Description,
            lastChanged: secret.LastChangedDate
        }));
    } catch (error) {
        console.error('Error listing secrets:', error);
        throw error;
    }
}

// MCP Tool: Create/Update Secret
async function putSecret(secretName, secretValue) {
    try {
        // Check if secret exists
        try {
            await secretsManager.describeSecret({ SecretId: secretName }).promise();
            // Secret exists, update it
            const result = await secretsManager.updateSecret({
                SecretId: secretName,
                SecretString: JSON.stringify(secretValue)
            }).promise();
            return { action: 'updated', ...result };
        } catch (e) {
            // Secret doesn't exist, create it
            const result = await secretsManager.createSecret({
                Name: secretName,
                SecretString: JSON.stringify(secretValue)
            }).promise();
            return { action: 'created', ...result };
        }
    } catch (error) {
        console.error(`Error putting secret ${secretName}:`, error);
        throw error;
    }
}

// MCP Tool: Rotate Secret
async function rotateSecret(secretName) {
    try {
        const result = await secretsManager.rotateSecret({
            SecretId: secretName,
            RotationLambdaARN: process.env.ROTATION_LAMBDA_ARN
        }).promise();
        return result;
    } catch (error) {
        console.error(`Error rotating secret ${secretName}:`, error);
        throw error;
    }
}

// MCP Server Implementation
const mcpTools = {
    'get_secret': {
        description: 'Retrieve a secret from AWS Secrets Manager',
        parameters: {
            secretName: { type: 'string', required: true }
        },
        handler: async (params) => getSecret(params.secretName)
    },
    'list_secrets': {
        description: 'List all secrets in AWS Secrets Manager',
        parameters: {},
        handler: async () => listSecrets()
    },
    'put_secret': {
        description: 'Create or update a secret in AWS Secrets Manager',
        parameters: {
            secretName: { type: 'string', required: true },
            secretValue: { type: 'object', required: true }
        },
        handler: async (params) => putSecret(params.secretName, params.secretValue)
    },
    'rotate_secret': {
        description: 'Rotate a secret in AWS Secrets Manager',
        parameters: {
            secretName: { type: 'string', required: true }
        },
        handler: async (params) => rotateSecret(params.secretName)
    }
};

// REST API Endpoints for MCP
app.post('/mcp/tools', (req, res) => {
    res.json(Object.keys(mcpTools).map(name => ({
        name,
        description: mcpTools[name].description,
        parameters: mcpTools[name].parameters
    })));
});

app.post('/mcp/execute', async (req, res) => {
    const { tool, parameters } = req.body;

    if (!mcpTools[tool]) {
        return res.status(400).json({ error: `Unknown tool: ${tool}` });
    }

    try {
        const result = await mcpTools[tool].handler(parameters);
        res.json({ success: true, result });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', service: 'AWS Secrets Manager MCP Bridge' });
});

const PORT = process.env.MCP_AWS_PORT || 8081;
app.listen(PORT, () => {
    console.log(`AWS Secrets Manager MCP Bridge running on port ${PORT}`);
    console.log(`Region: ${AWS.config.region}`);
});

module.exports = { getSecret, listSecrets, putSecret, rotateSecret };