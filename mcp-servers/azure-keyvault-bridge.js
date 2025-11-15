/**
 * Azure Key Vault MCP Bridge
 * This bridge allows MCP servers to retrieve secrets from Azure Key Vault
 */

const { DefaultAzureCredential } = require('@azure/identity');
const { SecretClient } = require('@azure/keyvault-secrets');
const express = require('express');
const bodyParser = require('body-parser');

// Initialize Azure Key Vault client
const credential = new DefaultAzureCredential();
const vaultUrl = process.env.AZURE_KEY_VAULT_URL || 'https://chuck-keyvault.vault.azure.net/';
const client = new SecretClient(vaultUrl, credential);

const app = express();
app.use(bodyParser.json());

// MCP Tool: Get Secret
async function getSecret(secretName) {
    try {
        const secret = await client.getSecret(secretName);
        return {
            name: secret.name,
            value: secret.value,
            properties: {
                enabled: secret.properties.enabled,
                expiresOn: secret.properties.expiresOn,
                createdOn: secret.properties.createdOn,
                updatedOn: secret.properties.updatedOn,
                version: secret.properties.version
            }
        };
    } catch (error) {
        console.error(`Error retrieving secret ${secretName}:`, error);
        throw error;
    }
}

// MCP Tool: List Secrets
async function listSecrets() {
    try {
        const secrets = [];
        for await (const secretProperties of client.listPropertiesOfSecrets()) {
            secrets.push({
                name: secretProperties.name,
                enabled: secretProperties.enabled,
                createdOn: secretProperties.createdOn,
                updatedOn: secretProperties.updatedOn,
                expiresOn: secretProperties.expiresOn
            });
        }
        return secrets;
    } catch (error) {
        console.error('Error listing secrets:', error);
        throw error;
    }
}

// MCP Tool: Set Secret
async function setSecret(secretName, secretValue, options = {}) {
    try {
        const result = await client.setSecret(secretName, secretValue, {
            enabled: options.enabled !== false,
            expiresOn: options.expiresOn,
            notBefore: options.notBefore,
            contentType: options.contentType || 'application/json'
        });
        return {
            name: result.name,
            value: result.value,
            version: result.properties.version,
            createdOn: result.properties.createdOn
        };
    } catch (error) {
        console.error(`Error setting secret ${secretName}:`, error);
        throw error;
    }
}

// MCP Tool: Delete Secret
async function deleteSecret(secretName) {
    try {
        const deletePoller = await client.beginDeleteSecret(secretName);
        const result = await deletePoller.pollUntilDone();
        return {
            name: result.name,
            deletedOn: result.deletedOn,
            scheduledPurgeDate: result.scheduledPurgeDate
        };
    } catch (error) {
        console.error(`Error deleting secret ${secretName}:`, error);
        throw error;
    }
}

// MCP Tool: Backup Secret
async function backupSecret(secretName) {
    try {
        const backup = await client.backupSecret(secretName);
        // Convert backup to base64 for safe transmission
        return {
            secretName: secretName,
            backup: Buffer.from(backup).toString('base64'),
            timestamp: new Date().toISOString()
        };
    } catch (error) {
        console.error(`Error backing up secret ${secretName}:`, error);
        throw error;
    }
}

// MCP Tool: Get Secret Versions
async function getSecretVersions(secretName) {
    try {
        const versions = [];
        for await (const secretProperties of client.listPropertiesOfSecretVersions(secretName)) {
            versions.push({
                version: secretProperties.version,
                enabled: secretProperties.enabled,
                createdOn: secretProperties.createdOn,
                updatedOn: secretProperties.updatedOn,
                expiresOn: secretProperties.expiresOn
            });
        }
        return versions;
    } catch (error) {
        console.error(`Error getting versions for secret ${secretName}:`, error);
        throw error;
    }
}

// MCP Server Implementation
const mcpTools = {
    'get_secret': {
        description: 'Retrieve a secret from Azure Key Vault',
        parameters: {
            secretName: { type: 'string', required: true }
        },
        handler: async (params) => getSecret(params.secretName)
    },
    'list_secrets': {
        description: 'List all secrets in Azure Key Vault',
        parameters: {},
        handler: async () => listSecrets()
    },
    'set_secret': {
        description: 'Create or update a secret in Azure Key Vault',
        parameters: {
            secretName: { type: 'string', required: true },
            secretValue: { type: 'string', required: true },
            options: { type: 'object', required: false }
        },
        handler: async (params) => setSecret(params.secretName, params.secretValue, params.options)
    },
    'delete_secret': {
        description: 'Delete a secret from Azure Key Vault',
        parameters: {
            secretName: { type: 'string', required: true }
        },
        handler: async (params) => deleteSecret(params.secretName)
    },
    'backup_secret': {
        description: 'Backup a secret from Azure Key Vault',
        parameters: {
            secretName: { type: 'string', required: true }
        },
        handler: async (params) => backupSecret(params.secretName)
    },
    'get_secret_versions': {
        description: 'Get all versions of a secret',
        parameters: {
            secretName: { type: 'string', required: true }
        },
        handler: async (params) => getSecretVersions(params.secretName)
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
    res.json({
        status: 'healthy',
        service: 'Azure Key Vault MCP Bridge',
        vaultUrl: vaultUrl
    });
});

const PORT = process.env.MCP_AZURE_PORT || 8082;
app.listen(PORT, () => {
    console.log(`Azure Key Vault MCP Bridge running on port ${PORT}`);
    console.log(`Vault URL: ${vaultUrl}`);
});

module.exports = { getSecret, listSecrets, setSecret, deleteSecret, backupSecret, getSecretVersions };