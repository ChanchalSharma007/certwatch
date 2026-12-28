# Future scope

Demo-only features that are outside the evaluated CertWatch scope.

`azure-sync/` holds the Azure Key Vault sync explainer at `/azure-sync` and the mock **Sync now** button on a project's asset list. The button calls the mock backend in `backend/certwatch/future_scope/azure_sync_mock/`, which reads `~/Downloads/certwatch-azure-key-vault-sample.json` and syncs the items that have an expiry date into the open project. New items are added with a random environment, and existing items with the same name are renewed or corrected when their expiry date differs. The result is shown in a toast and the asset list reloads.

The sample file format is described in [`backend/certwatch/future_scope/README.md`](../../backend/certwatch/future_scope/README.md).
