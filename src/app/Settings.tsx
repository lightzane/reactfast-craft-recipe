import { useState } from 'react';
import { useNavigate } from 'react-router';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { clearLocalData, seedData } from '@/data/seed';
import { ROUTE_NAMES } from '@/router/constants';
import { apiConfig } from '@/services/api-config';

const DEFAULT_URL = 'http://localhost:8000';

export default function Settings() {
  const navigate = useNavigate();
  const [url, setUrl] = useState(apiConfig.getBaseUrl() ?? DEFAULT_URL);
  const [connected, setConnected] = useState(apiConfig.isConnected());
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [autoCamelCase, setAutoCamelCase] = useState(apiConfig.getAutoCamelCase());

  async function handleConnect() {
    const trimmedUrl = url.trim();
    if (!trimmedUrl) return;

    setConnecting(true);
    setConnectError(null);

    try {
      const res = await fetch(`${trimmedUrl}/health`);
      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}.`);
      }
    } catch {
      setConnectError(
        "Couldn't reach a FastAPI server at that URL. Check it's running and the address is correct."
      );
      setConnecting(false);
      return;
    }

    clearLocalData();
    apiConfig.setBaseUrl(trimmedUrl);
    setConnected(true);
    setConnecting(false);
  }

  function handleDisconnect() {
    apiConfig.clearBaseUrl();
    setUrl(DEFAULT_URL);
    setConnected(false);
    setConnectError(null);
  }

  function handleLoadSampleData() {
    clearLocalData();
    seedData();
    navigate(ROUTE_NAMES.home);
  }

  return (
    <div className="max-w-lg p-6">
      <h2 className="mb-4 text-xl font-semibold">Settings</h2>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Backend Connection
            {connected && <Badge className="bg-green-600 dark:bg-green-500">Connected</Badge>}
          </CardTitle>
          <CardDescription>
            Optionally connect a FastAPI server to replace the built-in sample data with real API
            calls.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {connected ? (
            <>
              <p className="text-muted-foreground text-sm">
                Connected to: <span className="font-mono">{apiConfig.getBaseUrl()}</span>
              </p>
              <Button variant="destructive" onClick={handleDisconnect} className="w-fit">
                Disconnect
              </Button>
            </>
          ) : (
            <>
              <Input
                placeholder="http://localhost:8000"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setConnectError(null);
                }}
              />
              {connectError && <p className="text-destructive text-sm">{connectError}</p>}
              <Button onClick={handleConnect} disabled={connecting} className="w-fit">
                {connecting ? 'Connecting...' : 'Connect'}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {connected && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Auto camelCase</CardTitle>
            <CardDescription>
              {autoCamelCase
                ? 'Frontend converts camelCase ↔ snake_case automatically. Your FastAPI backend can use plain field names.'
                : "No conversion. Your backend's raw snake_case reaches the frontend as-is — some features may break."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Switch
                id="auto-camel-case"
                checked={autoCamelCase}
                onCheckedChange={(checked) => {
                  apiConfig.setAutoCamelCase(checked);
                  setAutoCamelCase(checked);
                }}
              />
              <label htmlFor="auto-camel-case" className="text-sm">
                {autoCamelCase ? 'On' : 'Off'}
              </label>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Sample Data</CardTitle>
          <CardDescription>
            {connected
              ? 'Not available while connected to a backend — this only affects local, in-memory data (not what the server returns).'
              : 'The app starts empty. Load the built-in sample items and recipes to try things out, or reset back to a clean slate.'}
          </CardDescription>
        </CardHeader>
        {!connected && (
          <CardContent className="flex flex-col gap-3">
            <Button variant="outline" onClick={handleLoadSampleData} className="w-fit">
              Load Sample Data
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
