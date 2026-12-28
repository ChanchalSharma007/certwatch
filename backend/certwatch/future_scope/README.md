# Future scope

Demo-only features that are outside the evaluated CertWatch scope.

`azure_sync_mock/` stands in for Azure Key Vault. `POST /projects/{project_id}/azure-sync` reads `~/Downloads/certwatch-azure-key-vault-sample.json` and syncs the items that have an `expiry_date` into that project. Items without an expiry date are skipped, secret values are never loaded, and each new item gets a random environment.

Items are matched to the project's assets by name:

- A new item is added. Its service name comes from the `service_name` tag, or from the project name when that tag is empty.
- A later expiry date is recorded as a renewal.
- An earlier expiry date corrects the asset's expiry.
- The same expiry date leaves the asset unchanged.

The response counts the `added`, `renewed`, `updated`, `unchanged` and `ignored` items.

Sample file format:

```json
{
  "secrets": [
    {
      "name": "payments-api-key",
      "expiry_date": "2027-06-30",
      "tags": { "asset_type": "api_token", "service_name": "payments" }
    }
  ],
  "certificates": [
    {
      "name": "api.example.com",
      "expiry_date": "2027-03-31",
      "tags": { "service_name": "gateway" }
    }
  ]
}
```

A secret's `asset_type` tag must be `api_token` or `client_secret`, and defaults to `client_secret`.

The matching UI lives in `frontend/future-scope/azure-sync/`.
